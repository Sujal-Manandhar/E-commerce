import { OrderStatus, PaymentProvider, PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateProvinceShippingFee } from "@/lib/nepal-locations";
import {
  initiateEsewaPayment,
  initiateFonepayPayment,
  initiateKhaltiPayment,
  verifyEsewaCallback,
  verifyKhaltiPayment,
} from "@/integrations/payments";
import type { CheckoutInput } from "@/validators/ecommerce";

export interface CheckoutItemInput {
  variantId: string;
  quantity: number;
}

export async function createOrderFromCheckout(params: {
  userId?: string | null;
  input: CheckoutInput;
  items: CheckoutItemInput[];
}) {
  if (!params.items.length) {
    throw new Error("BAD_REQUEST: Cart cannot be empty.");
  }

  const orderNumber = `SHP-${new Date().getFullYear()}-${Math.floor(
    100000 + Math.random() * 900000
  )}`;

  const createdOrder = await prisma.$transaction(async (tx) => {
    const variantIds = params.items.map((i) => i.variantId);
    const variants = await tx.productVariant.findMany({
      where: { id: { in: variantIds }, isActive: true },
      include: {
        product: { include: { images: { where: { isPrimary: true } } } },
        inventory: true,
      },
    });

    if (variants.length !== variantIds.length) {
      throw new Error("BAD_REQUEST: One or more selected product variants are unavailable.");
    }

    let subtotal = 0;
    const orderItemsData: {
      productId: string;
      variantId: string;
      productNameSnapshot: string;
      variantNameSnapshot: string;
      skuSnapshot: string;
      imageSnapshot: string | null;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }[] = [];

    for (const reqItem of params.items) {
      const variant = variants.find((v) => v.id === reqItem.variantId)!;
      const available =
        (variant.inventory?.quantityOnHand ?? 0) -
        (variant.inventory?.reservedQuantity ?? 0);
      if (available < reqItem.quantity) {
        throw new Error(
          `BAD_REQUEST: Insufficient stock for ${variant.product.name} (${variant.name}).`
        );
      }

      const unitPrice = Number(
        variant.priceOverride ??
          variant.product.discountPrice ??
          variant.product.basePrice
      );
      const lineTotal = unitPrice * reqItem.quantity;
      subtotal += lineTotal;

      orderItemsData.push({
        productId: variant.productId,
        variantId: variant.id,
        productNameSnapshot: variant.product.name,
        variantNameSnapshot: variant.name,
        skuSnapshot: variant.sku,
        imageSnapshot: variant.product.images[0]?.url ?? null,
        unitPrice,
        quantity: reqItem.quantity,
        lineTotal,
      });

      // Reserve inventory atomically
      await tx.inventory.update({
        where: { variantId: variant.id },
        data: {
          reservedQuantity: { increment: reqItem.quantity },
        },
      });
    }

    // Coupon calculation
    let discountTotal = 0;
    let couponId: string | null = null;
    if (params.input.couponCode) {
      const code = params.input.couponCode.trim().toUpperCase();
      const coupon = await tx.coupon.findUnique({ where: { code } });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.startsAt || coupon.startsAt <= new Date()) &&
        (!coupon.expiresAt || coupon.expiresAt >= new Date()) &&
        (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) &&
        (!coupon.minOrderAmount || subtotal >= Number(coupon.minOrderAmount))
      ) {
        couponId = coupon.id;
        if (coupon.discountType === "PERCENTAGE") {
          discountTotal = Math.round(
            (subtotal * Number(coupon.discountValue)) / 100
          );
          if (coupon.maxDiscountAmount) {
            discountTotal = Math.min(
              discountTotal,
              Number(coupon.maxDiscountAmount)
            );
          }
        } else {
          discountTotal = Math.min(Number(coupon.discountValue), subtotal);
        }

        await tx.coupon.update({
          where: { id: coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }
    }

    const settings = await tx.storeSettings.findUnique({
      where: { id: "default" },
    });
    const freeThreshold = settings ? Number(settings.freeShippingThreshold) : 5000;
    const defaultFee = settings ? Number(settings.defaultShippingFee) : 150;
    const shippingFee = calculateProvinceShippingFee(
      params.input.province,
      Math.max(0, subtotal - discountTotal),
      freeThreshold,
      defaultFee
    );
    const grandTotal = Math.max(0, subtotal - discountTotal) + shippingFee;

    const initialStatus: OrderStatus =
      params.input.paymentMethod === "COD"
        ? OrderStatus.ORDER_CONFIRMED
        : OrderStatus.PENDING_PAYMENT;

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: params.userId ?? null,
        guestEmail: params.input.email,
        guestPhone: params.input.phone,
        status: initialStatus,
        subtotal,
        discountTotal,
        shippingFee,
        grandTotal,
        currency: "NPR",
        couponId,
        notes: params.input.notes || null,
        shippingAddressSnapshot: {
          fullName: params.input.fullName,
          phone: params.input.phone,
          email: params.input.email,
          province: params.input.province,
          district: params.input.district,
          municipality: params.input.municipality,
          wardNumber: params.input.wardNumber,
          streetAddress: params.input.streetAddress,
          landmark: params.input.landmark || "",
        },
        items: { create: orderItemsData },
        statusHistory: {
          create: {
            toStatus: initialStatus,
            note:
              params.input.paymentMethod === "COD"
                ? "Order confirmed with Cash on Delivery"
                : `Awaiting ${params.input.paymentMethod} payment verification`,
          },
        },
        payments: {
          create: {
            provider: params.input.paymentMethod as PaymentProvider,
            status:
              params.input.paymentMethod === "COD"
                ? PaymentStatus.PENDING_VERIFICATION
                : PaymentStatus.INITIATED,
            amount: grandTotal,
            currency: "NPR",
          },
        },
      },
      include: { payments: true },
    });

    // For COD, deduct on-hand & release reservation immediately
    if (params.input.paymentMethod === "COD") {
      for (const reqItem of params.items) {
        await tx.inventory.update({
          where: { variantId: reqItem.variantId },
          data: {
            quantityOnHand: { decrement: reqItem.quantity },
            reservedQuantity: { decrement: reqItem.quantity },
          },
        });
      }
    }

    return order;
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  let gateway: ReturnType<typeof initiateEsewaPayment> | Awaited<ReturnType<typeof initiateKhaltiPayment>> | null = null;

  if (params.input.paymentMethod === "ESEWA") {
    gateway = initiateEsewaPayment({
      orderNumber: createdOrder.orderNumber,
      totalAmountNPR: Number(createdOrder.grandTotal),
      appUrl,
    });
  } else if (params.input.paymentMethod === "KHALTI") {
    gateway = await initiateKhaltiPayment({
      orderNumber: createdOrder.orderNumber,
      totalAmountNPR: Number(createdOrder.grandTotal),
      customerName: params.input.fullName,
      customerEmail: params.input.email,
      customerPhone: params.input.phone,
      appUrl,
    });
  } else if (params.input.paymentMethod === "FONEPAY") {
    gateway = initiateFonepayPayment({
      orderNumber: createdOrder.orderNumber,
      totalAmountNPR: Number(createdOrder.grandTotal),
      appUrl,
    });
  }

  if (gateway?.pidxOrRefId && createdOrder.payments[0]) {
    await prisma.payment.update({
      where: { id: createdOrder.payments[0].id },
      data: { pidxOrRefId: gateway.pidxOrRefId },
    });
  }

  return {
    orderId: createdOrder.id,
    orderNumber: createdOrder.orderNumber,
    status: createdOrder.status,
    grandTotal: Number(createdOrder.grandTotal),
    paymentMethod: params.input.paymentMethod,
    gateway,
  };
}

export async function verifyAndConfirmOrderPayment(params: {
  orderNumber: string;
  provider: "esewa" | "khalti";
  esewaData?: string;
  khaltiPidx?: string;
}) {
  const order = await prisma.order.findUnique({
    where: { orderNumber: params.orderNumber },
    include: { payments: true, items: true },
  });
  if (!order) throw new Error("NOT_FOUND: Order not found.");

  const payment = order.payments[0];
  if (!payment) throw new Error("NOT_FOUND: Payment record missing.");
  if (payment.status === PaymentStatus.PAID) {
    return { alreadyPaid: true, orderNumber: order.orderNumber };
  }

  const verification =
    params.provider === "esewa"
      ? await verifyEsewaCallback({
          encodedData: params.esewaData ?? "",
          expectedAmountNPR: Number(order.grandTotal),
        })
      : await verifyKhaltiPayment({
          pidx: params.khaltiPidx ?? payment.pidxOrRefId ?? "",
          expectedAmountNPR: Number(order.grandTotal),
        });

  if (!verification.verified) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.FAILED,
        rawGatewayResponse: verification.raw as object,
      },
    });
    throw new Error(
      `BAD_REQUEST: ${verification.reason ?? "Payment verification failed"}`
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: PaymentStatus.PAID,
        transactionId: verification.transactionId,
        rawGatewayResponse: verification.raw as object,
        verifiedAt: new Date(),
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.ORDER_CONFIRMED },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: OrderStatus.ORDER_CONFIRMED,
        note: `Verified ${params.provider.toUpperCase()} payment (${verification.transactionId})`,
      },
    });

    for (const item of order.items) {
      await tx.inventory.update({
        where: { variantId: item.variantId },
        data: {
          quantityOnHand: { decrement: item.quantity },
          reservedQuantity: { decrement: item.quantity },
        },
      });
    }
  });

  return {
    verified: true,
    orderNumber: order.orderNumber,
    transactionId: verification.transactionId,
  };
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  note?: string;
  adminUserId: string;
  trackingNumber?: string;
  carrierName?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: params.orderId },
      include: { items: true },
    });
    if (!order) throw new Error("NOT_FOUND: Order not found.");

    const updated = await tx.order.update({
      where: { id: order.id },
      data: { status: params.nextStatus },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: params.nextStatus,
        note: params.note ?? `Updated to ${params.nextStatus}`,
        changedByUserId: params.adminUserId,
      },
    });

    if (params.trackingNumber || params.carrierName) {
      await tx.shipment.upsert({
        where: { orderId: order.id },
        update: {
          trackingNumber: params.trackingNumber,
          carrierName: params.carrierName,
          shippedAt:
            params.nextStatus === OrderStatus.SHIPPED ? new Date() : undefined,
          deliveredAt:
            params.nextStatus === OrderStatus.DELIVERED ? new Date() : undefined,
        },
        create: {
          orderId: order.id,
          trackingNumber: params.trackingNumber,
          carrierName: params.carrierName,
          shippedAt:
            params.nextStatus === OrderStatus.SHIPPED ? new Date() : undefined,
        },
      });
    }

    // Restock if cancelled or returned from an active confirmed state
    if (
      (params.nextStatus === OrderStatus.CANCELLED ||
        params.nextStatus === OrderStatus.RETURNED_OR_REFUNDED) &&
      order.status !== OrderStatus.CANCELLED &&
      order.status !== OrderStatus.RETURNED_OR_REFUNDED
    ) {
      for (const item of order.items) {
        if (order.status === OrderStatus.PENDING_PAYMENT) {
          await tx.inventory.update({
            where: { variantId: item.variantId },
            data: { reservedQuantity: { decrement: item.quantity } },
          });
        } else {
          await tx.inventory.update({
            where: { variantId: item.variantId },
            data: { quantityOnHand: { increment: item.quantity } },
          });
        }
      }
    }

    return updated;
  });
}
