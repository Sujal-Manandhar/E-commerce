import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminSession();

    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalCustomers,
      totalProducts,
      revenueAgg,
      recentOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({
        where: {
          status: {
            in: [
              OrderStatus.PENDING_PAYMENT,
              OrderStatus.PAYMENT_VERIFICATION,
              OrderStatus.PROCESSING,
            ],
          },
        },
      }),
      prisma.order.count({ where: { status: OrderStatus.DELIVERED } }),
      prisma.user.count({ where: { role: { name: "CUSTOMER" } } }),
      prisma.product.count({ where: { isActive: true } }),
      prisma.order.aggregate({
        where: {
          status: {
            notIn: [OrderStatus.CANCELLED, OrderStatus.RETURNED_OR_REFUNDED],
          },
        },
        _sum: { grandTotal: true },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { payments: true },
      }),
    ]);

    // 7-day daily revenue buckets
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const recentSales = await prisma.order.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
        status: {
          notIn: [OrderStatus.CANCELLED, OrderStatus.RETURNED_OR_REFUNDED],
        },
      },
      select: { createdAt: true, grandTotal: true },
    });

    const dailyMap = new Map<string, { revenue: number; orders: number }>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      const label = d.toISOString().slice(0, 10);
      dailyMap.set(label, { revenue: 0, orders: 0 });
    }
    for (const row of recentSales) {
      const key = row.createdAt.toISOString().slice(0, 10);
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.revenue += Number(row.grandTotal);
        bucket.orders += 1;
      }
    }

    return ok({
      kpis: {
        totalSales: Number(revenueAgg._sum.grandTotal ?? 0),
        totalOrders,
        totalCustomers,
        totalProducts,
        pendingOrders,
        completedOrders,
      },
      salesSeries: Array.from(dailyMap.entries()).map(([date, val]) => ({
        date,
        revenue: val.revenue,
        orders: val.orders,
      })),
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        paymentMethod: o.payments[0]?.provider ?? "COD",
        grandTotal: Number(o.grandTotal),
        customerEmail: o.guestEmail ?? "",
        createdAt: o.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
