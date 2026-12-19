"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Globe,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart, useStore } from "@/components/providers/app-providers";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import { getDictionary } from "@/lib/i18n";
import { INITIAL_CATEGORIES } from "@/lib/catalog-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SiteHeader() {
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { locale, setLocale, wishlistIds } = useStore();
  const dict = getDictionary(locale);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);

  useEffect(() => {
    fetch("/api/v1/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (Array.isArray(json?.data) && json.data.length > 0) {
          setCategories(json.data);
        }
      })
      .catch(() => null);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <header className="wp-site-header sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Mobile Menu Trigger + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground hover:bg-muted lg:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/"
            className="flex items-baseline gap-2 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              shopify
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-accent sm:inline">
              Nepal
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          <Link
            href="/products"
            className="text-xs font-semibold uppercase tracking-widest text-foreground transition-colors hover:text-accent"
          >
            {dict.navShop}
          </Link>
          <div className="group relative">
            <Link
              href="/products"
              className="text-xs font-semibold uppercase tracking-widest text-foreground transition-colors hover:text-accent"
            >
              {dict.navCategories}
            </Link>
            <div className="invisible absolute left-0 top-full pt-3 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <div className="w-64 rounded-lg border border-border bg-card p-2 shadow-lg">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${cat.slug}`}
                    className="block rounded-md px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
                  >
                    <div className="font-medium">
                      {locale === "ne" && cat.nameNe ? cat.nameNe : cat.name}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <Link
            href="/products?sort=newest"
            className="text-xs font-semibold uppercase tracking-widest text-foreground transition-colors hover:text-accent"
          >
            {dict.navNewArrivals}
          </Link>
          <Link
            href="/about"
            className="text-xs font-semibold uppercase tracking-widest text-foreground transition-colors hover:text-accent"
          >
            {dict.navAbout}
          </Link>
          <Link
            href="/contact"
            className="text-xs font-semibold uppercase tracking-widest text-foreground transition-colors hover:text-accent"
          >
            {dict.navContact}
          </Link>
        </nav>

        {/* Actions: Search, Language Switcher, Wishlist, Account, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search products"
            aria-expanded={searchOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setLocale(locale === "en" ? "ne" : "en")}
            aria-label={`Switch language to ${locale === "en" ? "Nepali" : "English"}`}
            className="hidden h-9 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-muted sm:inline-flex"
          >
            <Globe className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <span>{locale === "en" ? "EN" : "NE"}</span>
          </button>

          <Link
            href="/account?tab=wishlist"
            aria-label={`Wishlist (${wishlistIds.length} items)`}
            className="relative hidden h-10 w-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted sm:inline-flex"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            {wishlistIds.length > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/account"
            aria-label={dict.accountLabel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted"
          >
            <User className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`${dict.cartLabel} (${itemCount} items)`}
            className="relative inline-flex h-10 items-center gap-2 rounded-md border border-border bg-card px-3 text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-muted"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground tabular-nums">
              {itemCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border bg-background px-4 py-3 sm:px-6 lg:px-8">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl gap-2">
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={dict.searchPlaceholder}
              aria-label="Search products"
              autoFocus
            />
            <Button type="submit">Search</Button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-5 lg:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={dict.searchPlaceholder}
              aria-label="Search products"
            />
            <Button type="submit" size="sm">
              Go
            </Button>
          </form>

          <nav aria-label="Mobile navigation" className="flex flex-col space-y-2">
            <Link
              href="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
            >
              {dict.navShop} All
            </Link>
            {INITIAL_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {locale === "ne" && cat.nameNe ? cat.nameNe : cat.name}
              </Link>
            ))}
            <Link
              href="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted"
            >
              {dict.navAbout}
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-md px-3 py-2 text-sm text-foreground hover:bg-muted"
            >
              {dict.navContact}
            </Link>
            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="text-xs font-medium text-muted-foreground">Language</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLocale(locale === "en" ? "ne" : "en")}
              >
                {locale === "en" ? "Switch to नेपाली" : "Switch to English"}
              </Button>
            </div>
          </nav>
        </div>
      )}
      <CartDrawer />
    </header>
  );
}
