import { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { listProducts } from "@/services/catalog.service";
import { INITIAL_PRODUCTS } from "@/lib/catalog-data";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const result = await listProducts({
      q: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      featured: sp.get("featured") === "true",
      inStock: sp.get("inStock") === "true",
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
    });

    return ok(result.items, 200, { pagination: result.pagination });
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      return ok(INITIAL_PRODUCTS, 200, {
        pagination: {
          page: 1,
          limit: INITIAL_PRODUCTS.length,
          total: INITIAL_PRODUCTS.length,
          totalPages: 1,
        },
      });
    }
    return handleApiError(err);
  }
}
