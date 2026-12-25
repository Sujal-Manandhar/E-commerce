"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import type { ProductDTO, ProductReviewDTO } from "@/types/ecommerce";
import { calculateDiscountPercent, formatDate, formatNPR } from "@/lib/formatters";
import { useCart, useStore } from "@/components/providers/app-providers";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { reviewSchema } from "@/validators/ecommerce";

type DescriptionBlock =
  | { type: "paragraph"; text: string }
  | { type: "bullets"; items: string[] };

function getDescriptionBlocks(description: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];
  let bullets: string[] = [];
  const flushBullets = () => {
    if (bullets.length > 0) {
      blocks.push({ type: "bullets", items: bullets });
      bullets = [];
    }
  };

  for (const line of description.split(/\r?\n/)) {
    const bullet = line.trim().match(/^(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (bullet) {
      bullets.push(bullet[1]);
    } else {
      flushBullets();
      if (line.trim()) blocks.push({ type: "paragraph", text: line.trim() });
    }
  }

  flushBullets();
  return blocks;
}

export function ProductDetailView({
  product,
  relatedProducts,
  recommendedProducts,
}: {
  product: ProductDTO;
  relatedProducts: ProductDTO[];
  recommendedProducts: ProductDTO[];
}) {
  const router = useRouter();
  const { addItem } = useCart();
  const { locale, isWishlisted, toggleWishlist } = useStore();
  const reviewSectionRef = useRef<HTMLElement>(null);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.stockAvailable > 0)?.id ??
      product.variants[0]?.id ??
      ""
  );
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        (product.optionGroups ?? []).map((group) => [
          group.name,
          group.values[0] ?? "",
        ])
      )
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviews, setReviews] = useState<ProductReviewDTO[]>(
    product.reviews ?? []
  );
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];
  const activeImage = product.images[selectedImageIdx] ?? product.images[0];
  const unitPrice =
    activeVariant?.priceOverride ?? product.discountPrice ?? product.basePrice;
  const discountPct = calculateDiscountPercent(
    product.basePrice,
    activeVariant?.priceOverride ?? product.discountPrice
  );
  const maxStock = activeVariant?.stockAvailable ?? 0;
  const inStock = maxStock > 0;
  const wishlisted = isWishlisted(product.id);
  const descriptionBlocks = getDescriptionBlocks(product.description);

  useEffect(() => {
    if (!reviewSectionRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-review-summary]",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-review-form]",
        { opacity: 0, x: -24 },
        { opacity: 1, x: 0, duration: 0.65, delay: 0.08, ease: "power3.out" }
      );
      gsap.fromTo(
        "[data-review-card]",
        { opacity: 0, y: 22, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.55,
          stagger: 0.1,
          delay: 0.12,
          ease: "power3.out",
        }
      );
    }, reviewSectionRef);

    return () => ctx.revert();
  }, [reviews.length]);

  const buildCartItem = () => {
    const parts = activeVariant.name.split("/").map((s) => s.trim());
    const colorPart = parts.length >= 2 ? parts[0] : "";
    const sizePart =
      selectedSize ||
      (parts.length >= 2 ? parts[1] : parts[0])
        .split(",")[0]
        ?.trim() ||
      "";
    const optionSummary = Object.entries(selectedOptions)
      .filter(([, value]) => value)
      .map(([name, value]) => `${name}: ${value}`)
      .join(" / ");
    const displayVariantName = [
      colorPart ? `${colorPart} / ${sizePart}` : sizePart || activeVariant.name,
      optionSummary,
    ]
      .filter(Boolean)
      .join(" / ");

    return {
      id: `${product.id}-${activeVariant.id}-${sizePart}-${encodeURIComponent(optionSummary)}`,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: activeVariant.id,
      variantName: displayVariantName,
      sku: activeVariant.sku,
      imageUrl: product.images[0]?.url ?? "/images/prod-headphones.jpg",
      unitPrice,
      regularPrice: product.basePrice,
      quantity,
      maxStock,
    };
  };

  const handleAddToCart = () => {
    if (!inStock || !activeVariant) return;
    addItem(buildCartItem());
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (!inStock || !activeVariant) return;
    addItem(buildCartItem());
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(false);

    const parsed = reviewSchema.safeParse({
      productId: product.id,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment,
    });
    if (!parsed.success) {
      setReviewError(parsed.error.issues[0]?.message ?? "Check review fields.");
      return;
    }

    try {
      const res = await fetch(`/api/v1/products/${product.slug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: parsed.data.rating,
          title: parsed.data.title,
          comment: parsed.data.comment,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.status === 401) {
        setReviewError("Please sign in to submit a customer review.");
        return;
      }
      if (!res.ok) {
        setReviewError(json?.error?.message ?? "Unable to save your review.");
        return;
      }

      const savedReview = json.data as ProductReviewDTO;
      setReviews((prev) => [
        savedReview,
        ...prev.filter((r) => r.id !== savedReview.id),
      ]);
      setReviewTitle("");
      setReviewComment("");
      setReviewSuccess(true);
    } catch {
      setReviewError("Network error while submitting review.");
    }
  };

  return (
    <div className="wp-single-product mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/products?category=${product.category.slug}`}
          className="hover:text-foreground"
        >
          {product.category.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="line-clamp-1 max-w-[18rem] font-medium text-foreground" title={product.name}>
          {product.name}
        </span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border bg-white p-4">
            <Image
              src={
                activeImage?.url
                  ? activeImage.url.startsWith("/") ||
                    activeImage.url.startsWith("http://") ||
                    activeImage.url.startsWith("https://") ||
                    activeImage.url.startsWith("data:")
                    ? activeImage.url
                    : `/${activeImage.url}`
                  : "/images/prod-headphones.jpg"
              }
              unoptimized={Boolean(activeImage?.url?.startsWith("data:"))}
              alt={activeImage?.altText ?? product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain p-2"
            />
            {discountPct > 0 && (
              <Badge variant="accent" className="absolute left-4 top-4">
                Save {discountPct}%
              </Badge>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1}: ${img.altText}`}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors ${
                    selectedImageIdx === idx
                      ? "border-primary"
                      : "border-border hover:border-muted-foreground"
                  }`}
                >
                  <Image
                    src={
                      img.url.startsWith("/") ||
                      img.url.startsWith("http://") ||
                      img.url.startsWith("https://") ||
                      img.url.startsWith("data:")
                        ? img.url
                        : `/${img.url}`
                    }
                    unoptimized={img.url.startsWith("data:")}
                    alt={img.altText}
                    fill
                    sizes="80px"
                    className="object-contain p-2"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info, Variants, CTA */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2 border-b border-border pb-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                {product.category.name}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                SKU: {activeVariant?.sku ?? product.sku}
              </span>
            </div>

            <h1 className="break-words font-sans text-lg font-semibold leading-snug text-foreground sm:text-xl lg:text-2xl">
              {locale === "ne" && product.nameNe ? product.nameNe : product.name}
            </h1>

            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center gap-1 text-sm font-medium tabular-nums">
                <Star className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
                <span>{product.ratingAvg.toFixed(1)}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                ({product.reviewCount} reviews)
              </span>
              <span aria-hidden="true" className="text-border">
                |
              </span>
              <Badge variant={inStock ? "success" : "destructive"}>
                {inStock ? `In Stock (${maxStock} left)` : "Out of Stock"}
              </Badge>
            </div>

            <div className="flex items-baseline gap-3 pt-3 tabular-nums">
              <span className="text-2xl font-bold text-foreground sm:text-3xl">
                {formatNPR(unitPrice, locale)}
              </span>
              {product.discountPrice && (
                <span className="text-base text-muted-foreground line-through">
                  {formatNPR(product.basePrice, locale)}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            {descriptionBlocks.map((block, index) =>
              block.type === "bullets" ? (
                <ul key={`bullets-${index}`} className="list-disc space-y-1 pl-5">
                  {block.items.map((item, itemIndex) => (
                    <li key={`${index}-${itemIndex}`}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p key={`paragraph-${index}`}>{block.text}</p>
              )
            )}
          </div>

          {/* Variant / Color / Size Selector */}
          {(() => {
            const parsedVariants = product.variants.map((v) => {
              const parts = v.name.split("/").map((s) => s.trim());
              const rawSize = parts.length >= 2 ? parts.slice(1).join(" / ") : v.name;
              const sizeList = rawSize
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              return {
                variant: v,
                color: parts.length >= 2 ? parts[0] : null,
                sizes: sizeList.length > 0 ? sizeList : [rawSize],
              };
            });
            const colors = Array.from(
              new Set(parsedVariants.map((p) => p.color).filter((c): c is string => Boolean(c)))
            );
            const colorIsVolumeLabel =
              colors.length === 1 && /^(liter|litre|volume)$/i.test(colors[0]);
            const sizes = Array.from(
              new Set(
                parsedVariants
                  .flatMap((p) => p.sizes)
                  .filter((s) => s && s.toLowerCase() !== "standard" && s.toLowerCase() !== "default")
              )
            );
            const activeParsed = parsedVariants.find((p) => p.variant.id === activeVariant?.id);
            const activeSize =
              selectedSize && activeParsed?.sizes.includes(selectedSize)
                ? selectedSize
                : activeParsed?.sizes.find((s) => sizes.includes(s)) ?? "";

            if (colors.length === 0 && sizes.length === 0) {
              return null;
            }

            return (
              <div className="space-y-4">
                {colors.length > 0 && !colorIsVolumeLabel && (
                  <div className="space-y-2">
                    <Label>
                      Color:{" "}
                      <span className="font-semibold text-foreground">
                        {activeParsed?.color}
                      </span>
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {colors.map((color, colorIdx) => {
                        const isSelected = activeParsed?.color === color;
                        const colorHasStock = parsedVariants.some(
                          (p) => p.color === color && p.variant.stockAvailable > 0
                        );
                        const matchingVariant =
                          parsedVariants.find(
                            (p) => p.color === color && (!activeSize || p.sizes.includes(activeSize)) && p.variant.stockAvailable > 0
                          )?.variant ??
                          parsedVariants.find((p) => p.color === color && p.variant.stockAvailable > 0)?.variant ??
                          parsedVariants.find((p) => p.color === color)?.variant;
                        return (
                          <button
                            key={color}
                            type="button"
                            disabled={!colorHasStock}
                            onClick={() => {
                              if (matchingVariant) {
                                setSelectedVariantId(matchingVariant.id);
                                setQuantity(1);
                              }
                              if (product.images.length > 1) {
                                const byText = product.images.findIndex(
                                  (img) =>
                                    img.altText?.toLowerCase().includes(color.toLowerCase()) ||
                                    img.url.toLowerCase().includes(color.toLowerCase())
                                );
                                setSelectedImageIdx(
                                  byText >= 0 ? byText : Math.min(colorIdx, product.images.length - 1)
                                );
                              }
                            }}
                            className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : colorHasStock
                                ? "border-border bg-card text-foreground hover:bg-muted"
                                : "cursor-not-allowed border-border bg-muted text-muted-foreground line-through opacity-60"
                            }`}
                          >
                            {color}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {sizes.length > 0 && (
                  <div className="space-y-2">
                    <Label>
                      {colorIsVolumeLabel ? "Volume" : "Size"}:{" "}
                      <span className="font-semibold text-foreground">
                        {activeSize}
                      </span>
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((size) => {
                        const isSelected = activeSize === size;
                        const matchingVariant = parsedVariants.find(
                          (p) =>
                            p.sizes.includes(size) &&
                            (!activeParsed?.color || p.color === activeParsed.color)
                        )?.variant;
                        const available = (matchingVariant?.stockAvailable ?? 0) > 0;
                        return (
                          <button
                            key={size}
                            type="button"
                            disabled={!available}
                            onClick={() => {
                              setSelectedSize(size);
                              if (matchingVariant) {
                                setSelectedVariantId(matchingVariant.id);
                                setQuantity(1);
                              }
                              const imageByLabel = product.images.findIndex(
                                (image) =>
                                  `${image.altText} ${image.url}`
                                    .toLowerCase()
                                    .includes(size.toLowerCase())
                              );
                              const imageByOrder =
                                product.images.length === sizes.length
                                  ? sizes.indexOf(size)
                                  : -1;
                              const imageIndex =
                                imageByLabel >= 0 ? imageByLabel : imageByOrder;
                              if (imageIndex >= 0) {
                                setSelectedImageIdx(imageIndex);
                              }
                            }}
                            className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : available
                                ? "border-border bg-card text-foreground hover:bg-muted"
                                : "cursor-not-allowed border-border bg-muted text-muted-foreground line-through opacity-60"
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {(product.optionGroups ?? []).map((group) => (
            <div key={group.name} className="space-y-2">
              <Label>
                {group.name}:{" "}
                <span className="font-semibold text-foreground">
                  {selectedOptions[group.name]}
                </span>
              </Label>
              <div className="flex flex-wrap gap-2">
                {group.values.map((value) => {
                  const selected = selectedOptions[group.name] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setSelectedOptions((previous) => ({
                          ...previous,
                          [group.name]: value,
                        }))
                      }
                      className={`rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:bg-muted"
                      }`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-md border border-border bg-card">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center text-foreground hover:bg-muted"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="flex h-full w-11 items-center justify-center text-foreground hover:bg-muted"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={!inStock}
                onClick={handleAddToCart}
                className="flex-1"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Add to Cart
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-destructive text-destructive" : ""}`}
                  aria-hidden="true"
                />
              </Button>
            </div>

            <Button
              type="button"
              variant="accent"
              size="lg"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="w-full font-semibold tracking-wide shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0"
            >
              <Zap className="h-4 w-4" aria-hidden="true" />
              Buy Now
            </Button>
          </div>

          {/* Delivery & Authenticity Assurances */}
          <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-muted/50 p-4 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">Nationwide Nepal Delivery</p>
                <p className="text-muted-foreground">Free over Rs. 5,000 · 1-2 days in Valley</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">Verified Payments</p>
                <p className="text-muted-foreground">eSewa, Khalti, Fonepay &amp; COD</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">7-Day Free Returns</p>
                <p className="text-muted-foreground">Easy exchange on unused items</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-accent" aria-hidden="true" />
              <div>
                <p className="font-semibold text-foreground">100% Authentic</p>
                <p className="text-muted-foreground">Quality checked before dispatch</p>
              </div>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="space-y-3 pt-2">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-foreground">
              Product Specifications
            </h2>
            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <table className="w-full text-sm">
                <tbody>
                  {Object.entries(product.specifications).map(([key, val]) => (
                    <tr key={key} className="border-b border-border last:border-0">
                      <th className="w-2/5 bg-muted/50 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {key}
                      </th>
                      <td className="px-4 py-2.5 text-foreground">{val}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section
        ref={reviewSectionRef}
        className="mt-16 overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-card via-card to-muted/40 p-5 sm:p-8 lg:p-10"
      >
        <div data-review-summary className="mb-8 flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
              Customer feedback
            </p>
            <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
              Verified Customer Reviews
            </h2>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-background/80 px-4 py-3 shadow-sm">
            <span className="text-3xl font-bold tabular-nums text-foreground">
              {product.ratingAvg.toFixed(1)}
            </span>
            <div>
              <div className="flex items-center gap-0.5" aria-label={`${product.ratingAvg.toFixed(1)} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(product.ratingAvg)
                        ? "fill-accent text-accent"
                        : "text-border"
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {product.reviewCount} verified shoppers
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              data-review-form
              className="review-enter review-delay-1 sticky top-6 space-y-5 rounded-xl border border-border bg-background p-5 shadow-[0_12px_35px_-24px_rgba(15,23,42,0.35)] transition-shadow duration-300 hover:shadow-[0_16px_40px_-20px_rgba(15,23,42,0.28)] sm:p-6"
            >
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Share your experience
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Help other shoppers make a confident choice.
                </p>
              </div>
              {reviewError && (
                <p role="alert" className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive">
                  {reviewError}
                </p>
              )}
              {reviewSuccess && (
                <p role="status" className="rounded-md border border-[#15803d]/20 bg-[#15803d]/5 px-3 py-2 text-xs font-medium text-[#15803d]">
                  Thank you! Your review has been added.
                </p>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="review-rating">Rating</Label>
                <select
                  id="review-rating"
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="flex h-10 w-full rounded-md border border-input bg-card px-3 text-sm"
                >
                  <option value={5}>5 Stars — Exceptional</option>
                  <option value={4}>4 Stars — Very Good</option>
                  <option value={3}>3 Stars — Average</option>
                  <option value={2}>2 Stars — Below Average</option>
                  <option value={1}>1 Star — Poor</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review-title">Headline</Label>
                <Input
                  id="review-title"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summarize your experience"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review-comment">Review</Label>
                <Textarea
                  id="review-comment"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share quality, fit, or delivery impressions..."
                />
              </div>

              <Button type="submit" size="sm" className="w-full">
                Submit Review
              </Button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {reviews.length === 0 ? (
              <div className="review-enter rounded-xl border border-dashed border-border bg-background p-10 text-center text-sm text-muted-foreground">
                <Star className="mx-auto h-6 w-6 text-accent/50" aria-hidden="true" />
                <p className="mt-3 font-medium text-foreground">No written reviews yet</p>
                <p className="mt-1">Be the first to share your experience.</p>
              </div>
            ) : (
              reviews.map((rev, index) => (
                <article
                  key={rev.id}
                  data-review-card
                  className="review-enter group rounded-xl border border-border bg-background p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_16px_36px_-24px_rgba(15,23,42,0.38)] sm:p-6"
                  style={{ animationDelay: `${100 + index * 90}ms` }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary" aria-hidden="true">
                        {rev.authorName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {rev.authorName}
                        </p>
                        {rev.verifiedPurchase && (
                          <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-[#15803d]">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Verified purchase
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? "fill-accent text-accent"
                            : "text-border"
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <h4 className="mt-3 font-sans text-sm font-semibold text-foreground">
                    {rev.title}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {rev.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-12">
          <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
            Related Products
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recommended Products */}
      {recommendedProducts.length > 0 && (
        <section className="mt-14 border-t border-border pt-12">
          <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
            Recommended For You
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
