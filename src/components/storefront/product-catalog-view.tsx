"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryDTO, ProductDTO } from "@/types/ecommerce";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getCategoryDepth, matchesCategory } from "@/lib/catalog-filters";

const PAGE_SIZE = 50;

export function ProductCatalogView({
  products,
  categories,
}: {
  products: ProductDTO[];
  categories: CategoryDTO[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";
  const initialCategory = searchParams.get("category") ?? "all";
  const initialSort = searchParams.get("sort") ?? "featured";
  const initialFeatured = searchParams.get("featured") === "true";

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState(initialSort);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [featuredOnly, setFeaturedOnly] = useState(initialFeatured);

  const { availableColors, availableSizes } = useMemo(() => {
    const colors = new Set<string>();
    const sizes = new Set<string>();
    for (const p of products) {
      for (const v of p.variants) {
        const parts = v.name.split("/").map((s) => s.trim());
        if (parts.length >= 2) {
          if (parts[0]) colors.add(parts[0]);
          parts[1]
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s && s.toLowerCase() !== "standard")
            .forEach((s) => sizes.add(s));
        } else if (v.name && v.name.toLowerCase() !== "standard") {
          v.name
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s && s.toLowerCase() !== "standard")
            .forEach((s) => sizes.add(s));
        }
      }
    }
    return {
      availableColors: Array.from(colors),
      availableSizes: Array.from(sizes),
    };
  }, [products]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY;

    const list = products.filter((p) => {
      if (!matchesCategory(p, selectedCategory, categories)) return false;
      if (featuredOnly && !p.isFeatured) return false;
      if (inStockOnly && p.totalStock <= 0) return false;
      if (onSaleOnly && !p.discountPrice) return false;
      if (minRating > 0 && p.ratingAvg < minRating) return false;
      if (selectedColor !== "all") {
        const hasColor = p.variants.some((v) =>
          v.name.toLowerCase().includes(selectedColor.toLowerCase())
        );
        if (!hasColor) return false;
      }
      if (selectedSize !== "all") {
        const hasSize = p.variants.some((v) =>
          v.name.toLowerCase().includes(selectedSize.toLowerCase())
        );
        if (!hasSize) return false;
      }

      const activePrice = p.discountPrice ?? p.basePrice;
      if (activePrice < min || activePrice > max) return false;

      if (q) {
        const hay = `${p.name} ${p.nameNe ?? ""} ${p.shortDescription} ${p.category.name} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = a.discountPrice ?? a.basePrice;
      const priceB = b.discountPrice ?? b.basePrice;
      switch (sortBy) {
        case "price-asc":
          return priceA - priceB;
        case "price-desc":
          return priceB - priceA;
        case "rating":
          return b.ratingAvg - a.ratingAvg;
        case "newest":
          return Number(b.isNewArrival) - Number(a.isNewArrival);
        case "bestselling":
          return Number(b.isBestSeller) - Number(a.isBestSeller);
        default:
          return Number(b.isFeatured) - Number(a.isFeatured);
      }
    });
  }, [
    products,
    categories,
    query,
    selectedCategory,
    featuredOnly,
    inStockOnly,
    onSaleOnly,
    minRating,
    selectedColor,
    selectedSize,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const resetFilters = () => {
    setQuery("");
    setSelectedCategory("all");
    setSortBy("featured");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setOnSaleOnly(false);
    setMinRating(0);
    setSelectedColor("all");
    setSelectedSize("all");
    setFeaturedOnly(false);
    setVisibleCount(PAGE_SIZE);
    router.replace("/products");
  };

  const FiltersPanel = (
    <div className="space-y-6 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-foreground">
          Filters
        </h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <Label>Category</Label>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
              selectedCategory === "all"
                ? "bg-primary font-medium text-primary-foreground"
                : "text-foreground hover:bg-muted"
            }`}
          >
            All Categories ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-md px-3 py-2 text-left text-sm transition-colors ${
                getCategoryDepth(cat, categories) > 0
                  ? "border-l border-border"
                  : ""
              } ${
                selectedCategory === cat.slug
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-foreground hover:bg-muted"
              }`}
              style={{
                marginLeft: `${getCategoryDepth(cat, categories) * 12}px`,
              }}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5 border-t border-border pt-5">
        <Label>Price Range (NPR)</Label>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="min-price" className="sr-only">
              Minimum price in NPR
            </label>
            <Input
              id="min-price"
              type="number"
              min={0}
              placeholder="Min Rs."
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="max-price" className="sr-only">
              Maximum price in NPR
            </label>
            <Input
              id="max-price"
              type="number"
              min={0}
              placeholder="Max Rs."
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-3 border-t border-border pt-5">
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          In stock only
        </label>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => setFeaturedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          Featured edit only
        </label>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => setOnSaleOnly(e.target.checked)}
            className="h-4 w-4 rounded border-input accent-primary"
          />
          On Sale / Discounted
        </label>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={minRating >= 4}
            onChange={(e) => setMinRating(e.target.checked ? 4 : 0)}
            className="h-4 w-4 rounded border-input accent-primary"
          />
          4★ &amp; Up
        </label>
      </div>

      {availableColors.length > 0 && (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Color
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() =>
                  setSelectedColor((prev) => (prev === color ? "all" : color))
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedColor === color
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {availableSizes.length > 0 && (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Size
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() =>
                  setSelectedSize((prev) => (prev === size ? "all" : size))
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedSize === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="flex flex-col justify-end gap-4 pb-2 md:flex-row md:items-end">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products or SKU..."
              aria-label="Search products"
              className="pl-9"
            />
          </div>

          <div className="w-44">
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <Select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="bestselling">Sort: Best Selling</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </Button>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="mt-6 lg:hidden">
          <div className="mb-2 flex justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setMobileFiltersOpen(false)}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Close Filters
            </Button>
          </div>
          {FiltersPanel}
        </div>
      )}

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{FiltersPanel}</aside>

        <div className="lg:col-span-9">
          {visibleProducts.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-foreground">
                No matching products found
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try clearing one or more filters or searching a broader term.
              </p>
              <Button type="button" onClick={resetFilters} className="mt-5">
                Clear Filters
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                  >
                    Load More Products ({filteredProducts.length - visibleCount} remaining)
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => setOnSaleOnly(e.target.checked)}
            className="h-4 w-4 rounded border-input accent-primary"
          />
          On Sale / Discounted
        </label>
        <label className="flex items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={minRating >= 4}
            onChange={(e) => setMinRating(e.target.checked ? 4 : 0)}
            className="h-4 w-4 rounded border-input accent-primary"
          />
          4★ &amp; Up
        </label>
      </div>

      {availableColors.length > 0 && (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Color
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableColors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() =>
                  setSelectedColor((prev) => (prev === color ? "all" : color))
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedColor === color
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {availableSizes.length > 0 && (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Size
          </p>
          <div className="flex flex-wrap gap-1.5">
            {availableSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() =>
                  setSelectedSize((prev) => (prev === size ? "all" : size))
                }
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedSize === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
