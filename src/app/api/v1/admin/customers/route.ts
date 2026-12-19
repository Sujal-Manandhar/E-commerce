import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminSession();
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        role: true,
        _count: { select: { orders: true } },
      },
    });
    return ok(
      users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        role: u.role.name,
        isActive: u.isActive,
        orderCount: u._count.orders,
        createdAt: u.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

const toggleCustomerSchema = z.object({
  userId: z.string().min(1),
  isActive: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdminSession();
    const { userId, isActive } = toggleCustomerSchema.parse(await req.json());
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: { id: true, isActive: true },
    });
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
