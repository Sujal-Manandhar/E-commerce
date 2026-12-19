import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { getCurrentSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const session = await getCurrentSession();

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payments: true,
        shipment: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!order) return fail("NOT_FOUND", "Order not found", 404);
    if (
      order.userId &&
      session?.sub !== order.userId &&
      session?.role !== "ADMIN" &&
      session?.role !== "STAFF"
    ) {
      return fail("FORBIDDEN", "Not authorized to view this order", 403);
    }

    return ok({
      orderNumber: order.orderNumber,
      status: order.status,
      subtotal: Number(order.subtotal),
      discountTotal: Number(order.discountTotal),
      shippingFee: Number(order.shippingFee),
      grandTotal: Number(order.grandTotal),
      currency: order.currency,
      paymentMethod: order.payments[0]?.provider ?? "COD",
      paymentStatus: order.payments[0]?.status ?? "INITIATED",
      shipment: order.shipment,
      timeline: order.statusHistory,
      items: order.items,
      createdAt: order.createdAt.toISOString(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
