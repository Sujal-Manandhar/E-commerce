import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  specifications: z.record(z.string()).optional(),
  categoryId: z.string().optional(),
  basePrice: z.number().positive().optional(),
  discountPrice: z.number().positive().nullable().optional(),
  ratingAvg: z.number().min(0).max(5).optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  variantId: z.string().optional(),
  variantName: z.string().min(1).optional(),
  stockQuantity: z.number().int().min(0).optional(),
  variants: z
    .array(
      z.object({
        id: z.string().optional(),
        color: z.string().optional(),
        size: z.string().optional(),
        stock: z.number().int().min(0),
      })
    )
    .optional(),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        altText: z.string().optional(),
        isPrimary: z.boolean().optional(),
      })
    )
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = updateProductSchema.parse(await req.json());

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id },
        data: {
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.shortDescription !== undefined
            ? { shortDescription: body.shortDescription }
            : {}),
          ...(body.description !== undefined
            ? { description: body.description }
            : {}),
          ...(body.specifications !== undefined
            ? { specifications: body.specifications }
            : {}),
          ...(body.categoryId !== undefined ? { categoryId: body.categoryId } : {}),
          ...(body.basePrice !== undefined ? { basePrice: body.basePrice } : {}),
          ...(body.discountPrice !== undefined
            ? { discountPrice: body.discountPrice }
            : {}),
          ...(body.ratingAvg !== undefined
            ? { ratingAvg: body.ratingAvg }
            : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
          ...(body.isFeatured !== undefined
            ? { isFeatured: body.isFeatured }
            : {}),
        },
      });

      if (body.variants !== undefined && body.variants.length > 0) {
        const keepIds = body.variants
          .map((v) => v.id)
          .filter((vid): vid is string => Boolean(vid));

        await tx.productVariant.deleteMany({
          where: {
            productId: id,
            ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
          },
        });

        for (let i = 0; i < body.variants.length; i++) {
          const v = body.variants[i];
          const vName = v.color?.trim()
            ? `${v.color.trim()} / ${v.size?.trim() || "Standard"}`
            : v.size?.trim() || "Standard";

          if (v.id) {
            await tx.productVariant.update({
              where: { id: v.id },
              data: { name: vName },
            });
            await tx.inventory.upsert({
              where: { variantId: v.id },
              update: { quantityOnHand: v.stock },
              create: { variantId: v.id, quantityOnHand: v.stock },
            });
          } else {
            const createdVar = await tx.productVariant.create({
              data: {
                productId: id,
                name: vName,
                sku: `${prod.sku}-V${Date.now().toString().slice(-4)}${i}`,
              },
            });
            await tx.inventory.create({
              data: { variantId: createdVar.id, quantityOnHand: v.stock },
            });
          }
        }
      } else if (body.stockQuantity !== undefined) {
        let targetVariantId = body.variantId;
        if (!targetVariantId) {
          const firstVariant = await tx.productVariant.findFirst({
            where: { productId: id },
            orderBy: { createdAt: "asc" },
          });
          targetVariantId = firstVariant?.id;
        }
        if (targetVariantId) {
          if (body.variantName !== undefined) {
            await tx.productVariant.update({
              where: { id: targetVariantId },
              data: { name: body.variantName },
            });
          }
          await tx.inventory.upsert({
            where: { variantId: targetVariantId },
            update: { quantityOnHand: body.stockQuantity },
            create: {
              variantId: targetVariantId,
              quantityOnHand: body.stockQuantity,
            },
          });
        }
      }

      if (body.images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (body.images.length > 0) {
          await tx.productImage.createMany({
            data: body.images.map((img, index) => ({
              productId: id,
              url: img.url,
              altText: img.altText ?? prod.name,
              isPrimary: img.isPrimary ?? index === 0,
              sortOrder: index,
            })),
          });
        }
      }

      return prod;
    });

    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
