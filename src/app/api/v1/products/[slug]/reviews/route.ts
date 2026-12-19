import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { reviewSchema } from "@/validators/ecommerce";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await requireSession();
    const { slug } = await context.params;
    const body = await req.json();

    const product = await prisma.product.findUnique({ where: { slug } });
    if (!product) return fail("NOT_FOUND", "Product not found", 404);

    const parsed = reviewSchema.parse({
      ...body,
      productId: product.id,
    });

    const deliveredOrder = await prisma.order.findFirst({
      where: {
        userId: session.sub,
        status: { in: ["ORDER_CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"] },
        items: { some: { productId: product.id } },
      },
      select: { id: true },
    });

    const result = await prisma.$transaction(async (tx) => {
      const review = await tx.review.upsert({
        where: {
          userId_productId: {
            userId: session.sub,
            productId: product.id,
          },
        },
        update: {
          rating: parsed.rating,
          title: parsed.title,
          comment: parsed.comment,
          verifiedPurchase: Boolean(deliveredOrder),
          orderId: deliveredOrder?.id ?? null,
        },
        create: {
          productId: product.id,
          userId: session.sub,
          orderId: deliveredOrder?.id ?? null,
          rating: parsed.rating,
          title: parsed.title,
          comment: parsed.comment,
          verifiedPurchase: Boolean(deliveredOrder),
          isApproved: true,
        },
        include: { user: { select: { name: true } } },
      });

      const agg = await tx.review.aggregate({
        where: { productId: product.id, isApproved: true },
        _avg: { rating: true },
        _count: { id: true },
      });

      await tx.product.update({
        where: { id: product.id },
        data: {
          ratingAvg: agg._avg.rating ?? parsed.rating,
          reviewCount: agg._count.id,
        },
      });

      return review;
    });

    return ok(
      {
        id: result.id,
        authorName: result.user.name,
        rating: result.rating,
        title: result.title,
        comment: result.comment,
        verifiedPurchase: result.verifiedPurchase,
        createdAt: result.createdAt.toISOString(),
      },
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
