"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronLeft,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { useCart, useStore } from "@/components/providers/app-providers";
import { formatNPR } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import type { ProductDTO } from "@/types/ecommerce";

const FREE_SHIPPING_THRESHOLD = 5000;

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    isCartOpen,
    openCart,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
  } = useCart();
  const { locale } = useStore();
  const [mounted, setMounted] = useState(false);
  const [quickProducts, setQuickProducts] = useState<ProductDTO[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isCartOpen) closeCart();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, closeCart]);

  useEffect(() => {
    if (!isCartOpen || quickProducts.length > 0) return;
    fetch("/api/v1/products?limit=4")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products && Array.isArray(data.products)) {
          setQuickProducts(data.products.slice(0, 4));
        }
      })
      .catch(() => null);
  }, [isCartOpen, quickProducts.length]);

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleQuickAddProduct = (product: ProductDTO) => {
    const primaryImage =
      product.images.find((i) => i.isPrimary) ?? product.images[0];
    const defaultVariant =
      product.variants.find((v) => v.stockAvailable > 0) ?? product.variants[0];
    if (!defaultVariant || product.totalStock <= 0) return;

    const activePrice = product.discountPrice ?? product.basePrice;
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
  };

  if (!mounted) return null;

  return createPortal(
    <>
      {/* Floating Right-Edge Cart Toggle Arrow */}
      {!isCartOpen && (
        <button
          id="floating-cart-trigger"
          type="button"
          onClick={openCart}
          aria-label={`Open cart (${itemCount} items)`}
          className="fixed right-0 top-1/2 z-[80] flex -translate-y-1/2 flex-col items-center gap-1.5 rounded-l-xl border border-r-0 border-white/15 bg-primary px-2.5 py-3 text-primary-foreground shadow-lg transition-all duration-200 hover:bg-secondary hover:pr-3.5"
        >
          <ChevronLeft className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground tabular-nums">
            {itemCount}
          </span>
        </button>
      )}

      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className={`fixed inset-0 z-[90] bg-slate-950/45 backdrop-blur-xs transition-opacity duration-300 ${
          isCartOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Full-Height Right Slide-Over Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
        className={`fixed inset-y-0 right-0 z-[100] flex h-screen w-full max-w-[420px] flex-col border-l border-border bg-card shadow-2xl transition-transform duration-300 ease-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-foreground">
            My Cart ({itemCount})
          </h2>
          <div className="w-8" />
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="border-b border-border bg-muted/30 px-5 py-3 text-center">
          <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-foreground">
            {remainingForFreeShipping === 0 ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#15803d]" aria-hidden="true" />
                <span className="font-semibold text-[#15803d]">
                  You&apos;ve unlocked Free Nationwide Shipping!
                </span>
              </>
            ) : (
              <>
                <Truck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>
                  Add{" "}
                  <strong className="text-primary">
                    {formatNPR(remainingForFreeShipping, locale)}
                  </strong>{" "}
                  more for Free Shipping
                </span>
              </>
            )}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-border">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remainingForFreeShipping === 0 ? "bg-[#15803d]" : "bg-primary"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-semibold text-foreground">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add items below or continue shopping.
              </p>
              <Button asChild size="sm" className="mt-4" onClick={closeCart}>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.variantId} className="flex items-center gap-3.5 py-4 first:pt-1">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={closeCart}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
                  >
                    <Image
                      src={item.imageUrl || "/images/prod-shawl.svg"}
                      alt={item.productName}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productSlug}`}
                      onClick={closeCart}
                      className="line-clamp-1 text-sm font-semibold text-foreground hover:text-accent"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-[11px] text-muted-foreground">
                      {item.variantName}
                    </p>
                    <p className="mt-1 text-xs font-bold text-foreground tabular-nums">
                      {formatNPR(item.unitPrice * item.quantity, locale)}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5">
                    <div className="inline-flex items-center rounded-md border border-border bg-background">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.variantId, item.quantity - 1)
                            : removeItem(item.variantId)
                        }
                        aria-label="Decrease quantity"
                        className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.variantId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Increase quantity"
                        className="flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="text-[11px] font-medium text-muted-foreground underline-offset-2 hover:text-destructive hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Upsell / Add More Products */}
          {quickProducts.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Your Order Goes Great With
              </p>
              <div className="space-y-3">
                {quickProducts.slice(0, 3).map((product) => {
                  const img =
                    product.images.find((i) => i.isPrimary) ?? product.images[0];
                  const price = product.discountPrice ?? product.basePrice;
                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-3 rounded-lg border border-border/80 bg-background/60 p-2.5"
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={closeCart}
                        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
                      >
                        <Image
                          src={img?.url ?? "/images/prod-shawl.svg"}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${product.slug}`}
                          onClick={closeCart}
                          className="line-clamp-1 text-xs font-semibold text-foreground hover:text-accent"
                          title={product.name}
                        >
                          {product.name}
                        </Link>
                        <p className="mt-0.5 text-xs font-bold text-primary tabular-nums">
                          {formatNPR(price, locale)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={product.totalStock <= 0}
                        onClick={() => handleQuickAddProduct(product)}
                        className="h-8 shrink-0 px-3 text-xs font-semibold"
                      >
                        Add to Order
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Checkout Bar */}
        {items.length > 0 && (
          <div className="flex items-center justify-between gap-4 border-t border-border bg-card px-5 py-4 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.08)]">
            <div>
              <p className="text-[11px] text-muted-foreground">Subtotal</p>
              <p className="text-base font-bold text-foreground tabular-nums">
                {formatNPR(subtotal, locale)}
              </p>
            </div>
            <Button
              asChild
              variant="accent"
              size="lg"
              className="flex-1 font-semibold"
              onClick={closeCart}
            >
              <Link href="/checkout">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Checkout
              </Link>
            </Button>
          </div>
        )}
      </aside>
    </>,
    document.body
  );
}
