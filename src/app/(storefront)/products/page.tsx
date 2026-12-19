import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getStorefrontCatalog } from "@/lib/storefront-data";
import { ProductCatalogView } from "@/components/storefront/product-catalog-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Browse curated Himalayan cashmere, vegetable-tanned leather, Bhaktapur stoneware, and everyday tech in NPR.",
};

export default async function ProductsPage() {
  const { categories, products } = await getStorefrontCatalog();
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-muted-foreground">
          Loading catalog...
        </div>
      }
    >
      <ProductCatalogView products={products} categories={categories} />
    </Suspense>
  );
}
