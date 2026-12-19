import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdminSession();
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } },
        product: { select: { name: true, slug: true } },
      },
    });
    return ok(reviews);
  } catch (err) {
    return handleApiError(err);
  }
}

const toggleReviewSchema = z.object({
  id: z.string().min(1),
  isApproved: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  try {
    await requireAdminSession();
    const { id, isApproved } = toggleReviewSchema.parse(await req.json());
    const updated = await prisma.review.update({
      where: { id },
      data: { isApproved },
    });
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
