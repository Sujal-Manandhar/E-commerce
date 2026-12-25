import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/formatters";

const categorySchema = z.object({
  name: z.string().min(2),
  nameNe: z.string().optional(),
  description: z.string().optional(),
  parentId: z.string().optional(),
});

export async function GET() {
  try {
    await requireAdminSession();
    const cats = await prisma.productCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: true } } },
    });
    return ok(cats);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = categorySchema.parse(await req.json());
    const baseSlug = slugify(body.name);
    const existingSlug = await prisma.productCategory.findUnique({
      where: { slug: baseSlug },
    });
    const finalSlug = existingSlug
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const cat = await prisma.productCategory.create({
      data: {
        name: body.name,
        nameNe: body.nameNe || null,
        slug: finalSlug,
        description: body.description || null,
        parentId: body.parentId || null,
      },
    });
    return ok(cat, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
