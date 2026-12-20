import Link from "next/link";
import Image from "next/image";
import {
  Apple,
  ArrowRight,
  Award,
  Camera,
  Coffee,
  Croissant,
  Gem,
  Headphones,
  Home,
  Laptop,
  Package,
  RefreshCw,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Smile,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  Truck,
  Utensils,
  Zap,
} from "lucide-react";
import {
  TESTIMONIALS,
} from "@/lib/catalog-data";
import { getStorefrontCatalog } from "@/lib/storefront-data";
import { ProductCard } from "@/components/storefront/product-card";
import { GsapHomepageEffects } from "@/components/storefront/gsap-homepage-effects";
import { HeroCarousel } from "@/components/storefront/hero-carousel";
import { NewsletterSection } from "@/components/storefront/newsletter-section";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("phone") || n.includes("mobile")) return Smartphone;
  if (n.includes("laptop") || n.includes("computer")) return Laptop;
  if (n.includes("audio") || n.includes("headphone")) return Headphones;
  if (n.includes("camera") || n.includes("smart home")) return Camera;
  if (n.includes("fruit") || n.includes("vegetable")) return Apple;
  if (n.includes("grain") || n.includes("cooking") || n.includes("kitchen")) return Utensils;
  if (n.includes("snack") || n.includes("beverage")) return Coffee;
  if (n.includes("dairy") || n.includes("bakery")) return Croissant;
  if (n.includes("bag") || n.includes("leather") || n.includes("carry")) return ShoppingBag;
  if (n.includes("jewel") || n.includes("watch")) return Gem;
  if (n.includes("kid") || n.includes("baby")) return Smile;
  if (n.includes("men") || n.includes("women") || n.includes("cloth") || n.includes("fashion") || n.includes("shoe")) return Shirt;
  if (n.includes("home") || n.includes("living") || n.includes("furniture")) return Home;
  if (n.includes("uncategorized")) return Package;
  return Tag;
}

export default async function HomePage() {
  const { categories, products } = await getStorefrontCatalog();
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);

  return (
    <div className="wp-homepage bg-background">
      <GsapHomepageEffects />

      {/* 1. Flipkart-Style Top Category Strip */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto px-4 py-3 sm:px-6 lg:justify-between lg:px-8">
          <Link
            href="/products"
            className="group flex shrink-0 flex-col items-center gap-1.5 px-2 py-1 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted text-foreground transition-transform group-hover:scale-105 group-hover:border-accent">
              <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-foreground group-hover:text-accent">
              Top Offers
            </span>
          </Link>
          {categories.map((category) => {
            const CategoryIcon = getCategoryIcon(category.name);
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group flex shrink-0 flex-col items-center gap-1.5 px-2 py-1 text-center"
              >
                <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-border bg-primary/5 text-primary transition-transform group-hover:scale-105 group-hover:border-accent">
                  {category.imageUrl ? (
                    <Image
                      src={category.imageUrl}
                      alt={category.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <CategoryIcon className="h-5 w-5 text-accent" aria-hidden="true" />
                  )}
                </div>
                <span className="text-xs font-medium text-foreground group-hover:text-accent">
                  {category.name}
                </span>
              </Link>
            );
          })}
          <Link
            href="/products?sort=newest"
            className="group flex shrink-0 flex-col items-center gap-1.5 px-2 py-1 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted text-foreground transition-transform group-hover:scale-105 group-hover:border-accent">
              <Award className="h-5 w-5 text-accent" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-foreground group-hover:text-accent">
              New Arrivals
            </span>
          </Link>
        </div>
      </section>

      {/* 2. Interactive Hero Carousel */}
      <HeroCarousel />

      {/* Quick Deals & Marketplace Highlights */}
      <section className="border-b border-border bg-muted/40">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-4 sm:grid-cols-4 sm:px-6 lg:px-8">
          <Link
            href="/products?featured=true"
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
              <Zap className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Flash Deals</p>
              <p className="text-[11px] text-muted-foreground">Limited-time offers</p>
            </div>
          </Link>
          <Link
            href="/products?sort=bestselling"
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Top Sellers</p>
              <p className="text-[11px] text-muted-foreground">Most loved items</p>
            </div>
          </Link>
          <Link
            href="/products?maxPrice=5000"
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
              <Tag className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Under Rs. 5,000</p>
              <p className="text-[11px] text-muted-foreground">Budget-friendly picks</p>
            </div>
          </Link>
          <Link
            href="/shipping-policy"
            className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-sm"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent">
              <Truck className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Free Delivery</p>
              <p className="text-[11px] text-muted-foreground">Orders over Rs. 5,000</p>
            </div>
          </Link>
        </div>
      </section>

      {/* 2. Categories Grid */}
      <section className="wp-categories-section mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Browse Departments
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-foreground hover:text-accent"
          >
            View All Products
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="wp-category-card group overflow-hidden rounded-lg border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                <Image
                  src={category.imageUrl ?? "/images/cat-apparel.svg"}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-semibold text-foreground group-hover:text-accent transition-colors">
                  {category.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Top Deals & Featured Products */}
      <section className="wp-featured-section border-y border-border bg-card py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                Top Deals &amp; Featured
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Handpicked best-value items across categories
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/products?featured=true">
                View All
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Promotional Banner & Special Offer */}
      <section className="wp-promo-section mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-border bg-primary text-primary-foreground lg:grid-cols-12">
          <div className="flex flex-col justify-center space-y-5 p-8 sm:p-12 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-sm border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#D97706]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Seasonal Privilege Offer
            </div>
            <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Save 10% on Your First Order with Code WELCOME10
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-white/75">
              Enjoy instant savings at checkout on orders above Rs. 1,500, plus
              complimentary nationwide shipping on orders over Rs. 5,000.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild variant="accent" size="lg">
                <Link href="/products">Shop Special Offers</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-white/30 bg-transparent text-white hover:bg-white/10"
              >
                <Link href="/shipping-policy">Delivery Zones</Link>
              </Button>
            </div>
          </div>
          <div className="flex flex-col justify-between border-t border-white/15 bg-secondary/40 p-8 sm:p-12 lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-5 w-5 text-[#D97706]" aria-hidden="true" />
                <div>
                  <h3 className="font-sans text-sm font-semibold">
                    Same-Day Kathmandu Valley Dispatch
                  </h3>
                  <p className="mt-1 text-xs text-white/70">
                    Orders confirmed before 2:00 PM NST ship the same day across
                    Kathmandu, Lalitpur, and Bhaktapur.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 text-[#D97706]" aria-hidden="true" />
                <div>
                  <h3 className="font-sans text-sm font-semibold">
                    Verified Gateway Checkout
                  </h3>
                  <p className="mt-1 text-xs text-white/70">
                    Server-verified eSewa, Khalti, Fonepay, or Cash on Delivery
                    at your doorstep.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RefreshCw className="mt-0.5 h-5 w-5 text-[#D97706]" aria-hidden="true" />
                <div>
                  <h3 className="font-sans text-sm font-semibold">
                    7-Day Hassle-Free Exchanges
                  </h3>
                  <p className="mt-1 text-xs text-white/70">
                    Easy size exchanges and full-value refunds on unworn items.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers */}
      <section className="wp-bestsellers-section mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              Customer Favorites
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
              Best-Selling Products
            </h2>
          </div>
          <Link
            href="/products?sort=bestselling"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-foreground hover:text-accent"
          >
            View All Best Sellers
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. New Arrivals */}
      <section className="wp-new-arrivals-section border-y border-border bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Just Landed
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/products?sort=newest"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-foreground hover:text-accent"
            >
              See What&apos;s New
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews & Trust */}
      <section className="wp-brand-story-section mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              <Award className="h-4 w-4" aria-hidden="true" />
              Verified Customer Reviews
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
              Trusted by Shoppers Across Nepal
            </h2>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 shadow-2xs">
            <div className="flex items-center gap-0.5 text-accent">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-accent" aria-hidden="true" />
              ))}
            </div>
            <div className="text-xs">
              <span className="font-bold text-foreground">4.9 / 5.0</span>
              <span className="ml-1 text-muted-foreground">Average Rating</span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {TESTIMONIALS.map((item) => {
            const initials = item.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            return (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-accent">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-accent" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="rounded-full bg-[#15803d]/10 px-2 py-0.5 text-[10px] font-semibold text-[#15803d]">
                      Verified Buyer
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-foreground">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {item.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.location} · <span className="text-accent">{item.product}</span>
                    </p>
                  </div>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </section>

      {/* 8. Newsletter Subscription */}
      <NewsletterSection />
    </div>
  );
}
