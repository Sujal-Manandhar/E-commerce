import { NextRequest } from "next/server";
import { DiscountType } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(32),
  description: z.string().optional(),
  discountType: z.nativeEnum(DiscountType),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().nonnegative().optional(),
  expiresAt: z.string().optional(),
});

export async function GET() {
  try {
    await requireAdminSession();
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return ok(
      coupons.map((c) => ({
        ...c,
        discountValue: Number(c.discountValue),
        minOrderAmount: c.minOrderAmount ? Number(c.minOrderAmount) : null,
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = couponSchema.parse(await req.json());
    const created = await prisma.coupon.create({
      data: {
        code: body.code.toUpperCase(),
        description: body.description || null,
        discountType: body.discountType,
        discountValue: body.discountValue,
        minOrderAmount: body.minOrderAmount ?? null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: true,
      },
    });
    return ok(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdminSession();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) throw new Error("BAD_REQUEST: Missing coupon id");
    await prisma.coupon.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
