import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/formatters";

const updateCategorySchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  parentId: z.string().nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = updateCategorySchema.parse(await req.json());

    const updated = await prisma.productCategory.update({
      where: { id },
      data: {
        name: body.name.trim(),
        slug: slugify(body.name.trim()),
        ...(body.parentId !== undefined
          ? { parentId: body.parentId || null }
          : {}),
        ...(body.description !== undefined
          ? { description: body.description }
          : {}),
      },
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

    await prisma.$transaction(async (tx) => {
      const productCount = await tx.product.count({
        where: { categoryId: id },
      });

      if (productCount > 0) {
        let fallback = await tx.productCategory.findFirst({
          where: { id: { not: id } },
          orderBy: { sortOrder: "asc" },
        });
        if (!fallback) {
          fallback = await tx.productCategory.create({
            data: {
              name: "Uncategorized",
              slug: `uncategorized-${Date.now()}`,
            },
          });
        }
        await tx.product.updateMany({
          where: { categoryId: id },
          data: { categoryId: fallback.id },
        });
      }

      await tx.productCategory.delete({ where: { id } });
    });

    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
