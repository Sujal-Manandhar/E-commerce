import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireSession();
    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      include: {
        role: true,
        addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] },
        orders: {
          orderBy: { createdAt: "desc" },
          include: {
            items: true,
            payments: true,
            shipment: true,
            statusHistory: { orderBy: { createdAt: "asc" } },
          },
        },
      },
    });

    if (!user) throw new Error("UNAUTHORIZED");

    return ok({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role.name,
      },
      addresses: user.addresses,
      orders: user.orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentMethod: o.payments[0]?.provider ?? "COD",
        paymentStatus: o.payments[0]?.status ?? "INITIATED",
        subtotal: Number(o.subtotal),
        discountTotal: Number(o.discountTotal),
        shippingFee: Number(o.shippingFee),
        grandTotal: Number(o.grandTotal),
        currency: o.currency,
        createdAt: o.createdAt.toISOString(),
        shippingAddress: o.shippingAddressSnapshot,
        trackingNumber: o.shipment?.trackingNumber,
        carrierName: o.shipment?.carrierName,
        items: o.items.map((i) => ({
          id: i.id,
          productName: i.productNameSnapshot,
          variantName: i.variantNameSnapshot,
          unitPrice: Number(i.unitPrice),
          quantity: i.quantity,
          lineTotal: Number(i.lineTotal),
          imageUrl: i.imageSnapshot ?? "/images/prod-shawl.svg",
        })),
        timeline: o.statusHistory.map((h) => ({
          status: h.toStatus,
          note: h.note ?? "",
          createdAt: h.createdAt.toISOString(),
        })),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
