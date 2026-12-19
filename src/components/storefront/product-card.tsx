"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Heart, ShoppingBag, Star } from "lucide-react";
import type { ProductDTO } from "@/types/ecommerce";
import { calculateDiscountPercent, formatNPR } from "@/lib/formatters";
import { useCart, useStore } from "@/components/providers/app-providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addItem } = useCart();
  const { locale, isWishlisted, toggleWishlist } = useStore();
  const [added, setAdded] = useState(false);

  const primaryImage =
    product.images.find((i) => i.isPrimary) ?? product.images[0];
  const secondaryImage =
    product.images.find((i) => i.id !== primaryImage?.id) ?? null;
  const defaultVariant =
    product.variants.find((v) => v.stockAvailable > 0) ?? product.variants[0];

  const activePrice = product.discountPrice ?? product.basePrice;
  const discountPct = calculateDiscountPercent(
    product.basePrice,
    product.discountPrice
  );
  const inStock = product.totalStock > 0;
  const wishlisted = isWishlisted(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inStock || !defaultVariant) return;

    addItem({
      id: `${product.id}-${defaultVariant.id}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: defaultVariant.id,
      variantName: defaultVariant.name,
      sku: defaultVariant.sku,
      imageUrl: primaryImage?.url ?? "/images/prod-shawl.svg",
      unitPrice: defaultVariant.priceOverride ?? activePrice,
      regularPrice: product.basePrice,
      quantity: 1,
      maxStock: defaultVariant.stockAvailable,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="wp-product-card group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-lg">
      <div className="relative aspect-square w-full overflow-hidden bg-white p-3">
        <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
          <Image
            src={primaryImage?.url ?? "/images/prod-shawl.svg"}
            alt={primaryImage?.altText ?? product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-contain transition-all duration-500 ease-out group-hover:scale-[1.04] ${
              secondaryImage ? "group-hover:opacity-0" : ""
            }`}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage.url}
              alt={secondaryImage.altText ?? `${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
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

      <div className="flex flex-1 flex-col justify-between p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {product.category.name}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground tabular-nums">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
              {product.ratingAvg.toFixed(1)}
            </span>
          </div>

          <h3 className="font-display text-lg font-semibold leading-snug text-foreground">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-accent transition-colors"
            >
              {locale === "ne" && product.nameNe ? product.nameNe : product.name}
            </Link>
          </h3>
        </div>

        <div className="mt-4 space-y-3">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold text-foreground">
              {formatNPR(activePrice, locale)}
            </span>
            {product.discountPrice && (
              <span className="text-xs text-muted-foreground line-through">
                {formatNPR(product.basePrice, locale)}
              </span>
            )}
          </div>

          <Button
            type="button"
            variant={added ? "secondary" : "outline"}
            size="sm"
            disabled={!inStock}
            onClick={handleQuickAdd}
            className="w-full transition-transform active:scale-[0.98]"
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                {inStock ? "Add to Cart" : "Out of Stock"}
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
