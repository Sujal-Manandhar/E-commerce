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

const PAGE_SIZE = 8;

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
  const [featuredOnly, setFeaturedOnly] = useState(initialFeatured);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY;

    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category.slug !== selectedCategory) {
        return false;
      }
      if (featuredOnly && !p.isFeatured) return false;
      if (inStockOnly && p.totalStock <= 0) return false;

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
    query,
    selectedCategory,
    featuredOnly,
    inStockOnly,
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
                selectedCategory === cat.slug
                  ? "bg-primary font-medium text-primary-foreground"
                  : "text-foreground hover:bg-muted"
              }`}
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
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Catalog
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Curated Collection
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing {visibleProducts.length} of {filteredProducts.length} products
          </p>
        </div>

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
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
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
      </div>
    </div>
  );
}
