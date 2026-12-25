"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check, Heart, ShoppingBag, Star, Zap } from "lucide-react";
import type { ProductDTO } from "@/types/ecommerce";
import { calculateDiscountPercent, formatNPR } from "@/lib/formatters";
import { useCart, useStore } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCatalogImageFallback } from "@/lib/catalog-images";

export function ProductCard({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { locale, isWishlisted, toggleWishlist } = useStore();
  const [added, setAdded] = useState(false);
  const [primaryImageFailed, setPrimaryImageFailed] = useState(false);
  const [secondaryImageFailed, setSecondaryImageFailed] = useState(false);

  const primaryImage =
    product.images.find((i) => i.isPrimary) ?? product.images[0];
  const secondaryImage =
    product.images.find((i) => i.id !== primaryImage?.id) ?? null;

  const normalizeSrc = (url?: string) => {
    if (!url) return "/images/prod-headphones.jpg";
    if (url.startsWith("/") || url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
      return url;
    }
    return `/${url}`;
  };

  const productImageFallback = getCatalogImageFallback(product.category.name);
  const primarySrc = primaryImageFailed
    ? productImageFallback
    : normalizeSrc(primaryImage?.url);
  const secondarySrc =
    secondaryImage && !secondaryImageFailed
      ? normalizeSrc(secondaryImage.url)
      : null;
  const activeVariants = product.variants.filter((variant) => variant.isActive);
  const productVariants = activeVariants.length > 0 ? activeVariants : product.variants;
  const selectedVariant =
    productVariants.find((variant) => variant.stockAvailable > 0) ??
    productVariants[0];

  const activePrice =
    selectedVariant?.priceOverride ?? product.discountPrice ?? product.basePrice;
  const discountPct = calculateDiscountPercent(
    product.basePrice,
    product.discountPrice
  );
  const inStock = (selectedVariant?.stockAvailable ?? product.totalStock) > 0;
  const wishlisted = isWishlisted(product.id);

  const createCartItem = () => {
    if (!inStock || !selectedVariant) return null;
    return {
      id: `${product.id}-${selectedVariant.id}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      sku: selectedVariant.sku,
      imageUrl: primarySrc,
      unitPrice: activePrice,
      regularPrice: product.basePrice,
      quantity: 1,
      maxStock: selectedVariant.stockAvailable,
    };
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    const item = createCartItem();
    if (!item) return;

    addItem(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    const item = createCartItem();
    if (!item) return;

    addItem(item);
    router.push("/checkout");
  };

  return (
    <article className="wp-product-card group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-lg">
      <div className="relative aspect-square w-full overflow-hidden bg-white p-3">
        <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={primarySrc}
            alt={primaryImage?.altText ?? product.name}
            fill
            unoptimized={primarySrc.startsWith("data:")}
            onError={() => setPrimaryImageFailed(true)}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 16.67vw"
            className={`object-contain transition-all duration-500 ease-out group-hover:scale-[1.04] ${
              secondarySrc ? "group-hover:opacity-0" : ""
            }`}
          />
          {secondarySrc && (
            <Image
              src={secondarySrc}
              alt={secondaryImage?.altText ?? `${product.name} alternate view`}
              fill
              unoptimized={secondarySrc.startsWith("data:")}
              onError={() => setSecondaryImageFailed(true)}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 16.67vw"
              className="object-contain opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Quick View Pill */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <span className="rounded-full border border-border/80 bg-card/90 px-3 py-1 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-xs">
            View Details
          </span>
        </div>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && (
            <Badge variant="accent">-{discountPct}%</Badge>
          )}
          {product.isNewArrival && discountPct === 0 && (
            <Badge variant="default">New</Badge>
          )}
          {!inStock && (
            <Badge variant="destructive">Out of Stock</Badge>
          )}
        </div>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wishlisted}
          className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 text-foreground backdrop-blur-xs transition-colors hover:bg-card"
        >
          <Heart
            className={`h-4 w-4 ${wishlisted ? "fill-destructive text-destructive" : ""}`}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[9px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-[10px]">
              {product.category.name}
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-foreground tabular-nums">
              <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
              {product.ratingAvg.toFixed(1)}
            </span>
          </div>

          <h3 className="line-clamp-2 min-h-9 font-sans text-xs font-semibold leading-snug text-foreground sm:text-sm">
            <Link
              href={`/products/${product.slug}`}
              className="transition-colors hover:text-accent"
              title={locale === "ne" && product.nameNe ? product.nameNe : product.name}
            >
              {locale === "ne" && product.nameNe ? product.nameNe : product.name}
            </Link>
          </h3>
        </div>

        <div className="mt-2 space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
            <span className="text-sm font-bold text-foreground sm:text-base">
              {formatNPR(activePrice, locale)}
            </span>
            {product.discountPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatNPR(product.basePrice, locale)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-1">
            <Button
              type="button"
              variant={added ? "secondary" : "outline"}
              size="sm"
              disabled={!inStock}
              onClick={handleQuickAdd}
              className="h-7 w-full gap-1 whitespace-nowrap px-2 text-[10px] transition-transform active:scale-[0.98]"
            >
              {added ? (
                <>
                  <Check className="h-3 w-3 shrink-0 text-[#15803d]" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{inStock ? "Add to Cart" : "Out of Stock"}</span>
                </>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="h-7 w-full gap-1 whitespace-nowrap px-2 text-[10px] transition-transform active:scale-[0.98]"
            >
              <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Buy Now</span>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
