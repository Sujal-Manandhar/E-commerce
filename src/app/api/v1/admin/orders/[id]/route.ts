import { NextRequest } from "next/server";
import { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { transitionOrderStatus } from "@/services/order.service";

const updateOrderSchema = z.object({
  status: z.nativeEnum(OrderStatus),
  note: z.string().optional(),
  trackingNumber: z.string().optional(),
  carrierName: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdminSession();
    const { id } = await context.params;
    const body = updateOrderSchema.parse(await req.json());

    const updated = await transitionOrderStatus({
      orderId: id,
      nextStatus: body.status,
      note: body.note,
      adminUserId: admin.sub,
      trackingNumber: body.trackingNumber,
      carrierName: body.carrierName,
    });

    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
