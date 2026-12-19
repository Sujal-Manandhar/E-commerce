import { NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { getProductBySlug } from "@/services/catalog.service";
import { INITIAL_PRODUCTS } from "@/lib/catalog-data";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);
    if (!product) return fail("NOT_FOUND", "Product not found", 404);
    return ok(product);
  } catch (err) {
    const { slug } = await context.params;
    if (process.env.NODE_ENV !== "production") {
      const fallback = INITIAL_PRODUCTS.find((p) => p.slug === slug);
      if (fallback) return ok(fallback);
    }
    return handleApiError(err);
  }
}
