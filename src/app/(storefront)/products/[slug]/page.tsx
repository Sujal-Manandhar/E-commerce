import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontCatalog, getStorefrontProduct } from "@/lib/storefront-data";
import { ProductDetailView } from "@/components/storefront/product-detail-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStorefrontProduct(slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | shopify Nepal`,
      description: product.shortDescription,
      images: product.images[0]?.url ? [{ url: product.images[0].url }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, catalog] = await Promise.all([
    getStorefrontProduct(slug),
    getStorefrontCatalog(),
  ]);
  if (!product) notFound();

  const relatedProducts = catalog.products
    .filter((p) => p.category.id === product.category.id && p.id !== product.id)
    .slice(0, 4);

  const recommendedProducts = catalog.products
    .filter((p) => p.id !== product.id && !relatedProducts.some((r) => r.id === p.id))
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription,
    image: product.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "NPR",
      price: product.discountPrice ?? product.basePrice,
      availability:
        product.totalStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailView
        product={product}
        relatedProducts={relatedProducts}
        recommendedProducts={recommendedProducts}
      />
    </>
  );
}
