import { prisma } from "@/lib/prisma";
import type { CategoryDTO, ProductDTO } from "@/types/ecommerce";

const SELECTABLE_SPEC_PREFIX = "__option__:";

function mapSpecifications(raw: unknown): {
  specifications: Record<string, string>;
  optionGroups: NonNullable<ProductDTO["optionGroups"]>;
} {
  const specifications: Record<string, string> = {};
  const optionGroups: NonNullable<ProductDTO["optionGroups"]> = [];

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { specifications, optionGroups };
  }

  for (const [key, rawValue] of Object.entries(raw)) {
    if (typeof rawValue !== "string") continue;
    if (key.startsWith(SELECTABLE_SPEC_PREFIX)) {
      const name = key.slice(SELECTABLE_SPEC_PREFIX.length);
      const values = rawValue
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
      if (name && values.length > 0) optionGroups.push({ name, values });
    } else {
      specifications[key] = rawValue;
    }
  }

  return { specifications, optionGroups };
}

export interface ProductFilterParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  inStock?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

export async function listCategories(): Promise<CategoryDTO[]> {
  const rows = await prisma.productCategory.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    nameNe: c.nameNe,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    parentId: c.parentId,
    productCount: c._count.products,
  }));
}

export async function listProducts(params: ProductFilterParams = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 12));
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = { isActive: true };
  if (params.category && params.category !== "all") {
    where.category = { slug: params.category };
  }
  if (params.featured) {
    where.isFeatured = true;
  }
  if (params.q) {
    where.OR = [
      { name: { contains: params.q, mode: "insensitive" } },
      { shortDescription: { contains: params.q, mode: "insensitive" } },
      { sku: { contains: params.q, mode: "insensitive" } },
    ];
  }
  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    where.basePrice = {
      ...(params.minPrice !== undefined ? { gte: params.minPrice } : {}),
      ...(params.maxPrice !== undefined ? { lte: params.maxPrice } : {}),
    };
  }

  let orderBy: Record<string, string> = { isFeatured: "desc" };
  switch (params.sort) {
    case "price-asc":
      orderBy = { basePrice: "asc" };
      break;
    case "price-desc":
      orderBy = { basePrice: "desc" };
      break;
    case "newest":
      orderBy = { createdAt: "desc" };
      break;
    case "bestselling":
      orderBy = { isBestSeller: "desc" };
      break;
    case "rating":
      orderBy = { ratingAvg: "desc" };
      break;
  }

  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        variants: {
          where: { isActive: true },
          include: { inventory: true },
        },
      },
    }),
  ]);

  const items: ProductDTO[] = rows
    .map((p) => {
      const productSpecs = mapSpecifications(p.specifications);
      const variants = p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        name: v.name,
        size: v.size,
        color: v.color,
        priceOverride: v.priceOverride ? Number(v.priceOverride) : null,
        stockAvailable: Math.max(
          0,
          (v.inventory?.quantityOnHand ?? 0) - (v.inventory?.reservedQuantity ?? 0)
        ),
        isActive: v.isActive,
      }));
      const totalStock = variants.reduce((s, v) => s + v.stockAvailable, 0);
      return {
        id: p.id,
        name: p.name,
        nameNe: p.nameNe,
        slug: p.slug,
        sku: p.sku,
        shortDescription: p.shortDescription,
        description: p.description,
        ...productSpecs,
        basePrice: Number(p.basePrice),
        discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
        category: {
          id: p.category.id,
          name: p.category.name,
          nameNe: p.category.nameNe,
          slug: p.category.slug,
          parentId: p.category.parentId,
          description: p.category.description,
          imageUrl: p.category.imageUrl,
        },
        images: p.images.map((img) => ({
          id: img.id,
          url: img.url,
          altText: img.altText,
          isPrimary: img.isPrimary,
          sortOrder: img.sortOrder,
        })),
        variants,
        isFeatured: p.isFeatured,
        isBestSeller: p.isBestSeller,
        isNewArrival: p.isNewArrival,
        ratingAvg: Number(p.ratingAvg),
        reviewCount: p.reviewCount,
        totalStock,
      };
    })
    .filter((p) => (params.inStock ? p.totalStock > 0 : true));

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const p = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, include: { inventory: true } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
    },
  });
  if (!p) return null;

  const variants = p.variants.map((v) => ({
    id: v.id,
    sku: v.sku,
    name: v.name,
    size: v.size,
    color: v.color,
    priceOverride: v.priceOverride ? Number(v.priceOverride) : null,
    stockAvailable: Math.max(
      0,
      (v.inventory?.quantityOnHand ?? 0) - (v.inventory?.reservedQuantity ?? 0)
    ),
    isActive: v.isActive,
  }));
  const productSpecs = mapSpecifications(p.specifications);

  return {
    id: p.id,
    name: p.name,
    nameNe: p.nameNe,
    slug: p.slug,
    sku: p.sku,
    shortDescription: p.shortDescription,
    description: p.description,
    ...productSpecs,
    basePrice: Number(p.basePrice),
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    category: {
      id: p.category.id,
      name: p.category.name,
      nameNe: p.category.nameNe,
      slug: p.category.slug,
      description: p.category.description,
      imageUrl: p.category.imageUrl,
    },
    images: p.images.map((img) => ({
      id: img.id,
      url: img.url,
      altText: img.altText,
      isPrimary: img.isPrimary,
      sortOrder: img.sortOrder,
    })),
    variants,
    isFeatured: p.isFeatured,
    isBestSeller: p.isBestSeller,
    isNewArrival: p.isNewArrival,
    ratingAvg: Number(p.ratingAvg),
    reviewCount: p.reviewCount,
    totalStock: variants.reduce((s, v) => s + v.stockAvailable, 0),
    reviews: p.reviews.map((r) => ({
      id: r.id,
      authorName: r.user.name,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      verifiedPurchase: r.verifiedPurchase,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}
