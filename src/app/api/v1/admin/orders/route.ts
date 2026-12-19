import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminSession();
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
        payments: true,
        shipment: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
    return ok(
      orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentMethod: o.payments[0]?.provider ?? "COD",
        paymentStatus: o.payments[0]?.status ?? "INITIATED",
        grandTotal: Number(o.grandTotal),
        customerName:
          o.user?.name ??
          (o.shippingAddressSnapshot as { fullName?: string })?.fullName ??
          "Guest",
        customerEmail: o.user?.email ?? o.guestEmail ?? "",
        trackingNumber: o.shipment?.trackingNumber ?? "",
        carrierName: o.shipment?.carrierName ?? "",
        itemsCount: o.items.reduce((s, i) => s + i.quantity, 0),
        createdAt: o.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}
