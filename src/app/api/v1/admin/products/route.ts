import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { slugify } from "@/lib/formatters";

const createProductSchema = z.object({
  name: z.string().min(2),
  nameNe: z.string().optional(),
  sku: z.string().min(2),
  shortDescription: z.string().min(5),
  description: z.string().min(10),
  basePrice: z.number().positive(),
  discountPrice: z.number().positive().nullable().optional(),
  categoryId: z.string().min(1),
  imageUrl: z.string().min(1),
  variantName: z.string().min(1).default("Standard"),
  stock: z.number().int().min(0).default(10),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    await requireAdminSession();
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: { include: { inventory: true } },
      },
    });
    return ok(
      products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        shortDescription: p.shortDescription,
        description: p.description,
        specifications: (p.specifications as Record<string, string> | null) ?? {},
        ratingAvg: Number(p.ratingAvg),
        basePrice: Number(p.basePrice),
        discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
        categoryName: p.category.name,
        categoryId: p.categoryId,
        isActive: p.isActive,
        isFeatured: p.isFeatured,
        images: p.images.map((img) => ({
          id: img.id,
          url: img.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
        })),
        totalStock: p.variants.reduce(
          (s, v) => s + (v.inventory?.quantityOnHand ?? 0),
          0
        ),
        variants: p.variants.map((v) => ({
          id: v.id,
          name: v.name,
          sku: v.sku,
          quantityOnHand: v.inventory?.quantityOnHand ?? 0,
        })),
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json();
    const parsed = createProductSchema.parse(body);
    const slug = `${slugify(parsed.name)}-${Date.now().toString().slice(-4)}`;

    const created = await prisma.product.create({
      data: {
        name: parsed.name,
        nameNe: parsed.nameNe || null,
        slug,
        sku: parsed.sku,
        shortDescription: parsed.shortDescription,
        description: parsed.description,
        basePrice: parsed.basePrice,
        discountPrice: parsed.discountPrice ?? null,
        categoryId: parsed.categoryId,
        isFeatured: parsed.isFeatured,
        isNewArrival: parsed.isNewArrival,
        images: {
          create: {
            url: parsed.imageUrl,
            altText: parsed.name,
            isPrimary: true,
            sortOrder: 0,
          },
        },
        variants: {
          create: {
            sku: `${parsed.sku}-STD`,
            name: parsed.variantName,
            inventory: {
              create: {
                quantityOnHand: parsed.stock,
                reservedQuantity: 0,
                lowStockThreshold: 5,
              },
            },
          },
        },
      },
    });

    return ok(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
