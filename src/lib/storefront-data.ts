import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from "@/lib/catalog-data";
import {
  getProductBySlug,
  listCategories,
  listProducts,
} from "@/services/catalog.service";
import type { CategoryDTO, ProductDTO } from "@/types/ecommerce";

export async function getStorefrontCatalog(): Promise<{
  categories: CategoryDTO[];
  products: ProductDTO[];
}> {
  try {
    const [categories, productResult] = await Promise.all([
      listCategories(),
      listProducts({ limit: 50 }),
    ]);

    if (categories.length > 0 && productResult.items.length > 0) {
      return { categories, products: productResult.items };
    }
  } catch {
    // Fallback cleanly when PostgreSQL has not been migrated/seeded yet
  }

  return {
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
  };
}

export async function getStorefrontProduct(
  slug: string
): Promise<ProductDTO | null> {
  try {
    const dbProduct = await getProductBySlug(slug);
    if (dbProduct) return dbProduct;
  } catch {
    // Fallback cleanly when PostgreSQL has not been migrated/seeded yet
  }
  return INITIAL_PRODUCTS.find((p) => p.slug === slug) ?? null;
}
