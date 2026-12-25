"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import { useCart, useStore } from "@/components/providers/app-providers";
import { formatNPR } from "@/lib/formatters";
import { NEPAL_PROVINCES } from "@/lib/nepal-locations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function CartPage() {
  const {
    items,
    subtotal,
    couponCode,
    discountAmount,
    shippingProvince,
    shippingFee,
    grandTotal,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    setShippingProvince,
  } = useCart();
  const { locale } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const result = applyCoupon(couponInput);
    setCouponFeedback(result);
    if (result.valid) setCouponInput("");
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-border bg-card">
          <ShoppingBag className="h-7 w-7 text-muted-foreground" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-semibold text-foreground sm:text-4xl">
          Your Shopping Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Explore our electronics, fashion, accessories, and everyday essentials.
        </p>
        <Button asChild size="lg" className="mt-7">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="wp-cart-page mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Bag
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
          Shopping Cart
        </h1>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Cart Items Table */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>

                <div className="space-y-1">
                  <Link
                    href={`/products/${item.productSlug}`}
                    className="line-clamp-2 text-sm font-semibold leading-snug text-foreground hover:text-accent"
                    title={item.productName}
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    Variant: {item.variantName} · SKU: {item.sku}
                  </p>
                  <p className="text-sm font-semibold text-foreground tabular-nums">
                    {formatNPR(item.unitPrice, locale)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex h-9 items-center rounded-md border border-border bg-background">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.productName}`}
                    className="flex h-full w-9 items-center justify-center hover:bg-muted"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.productName}`}
                    className="flex h-full w-9 items-center justify-center hover:bg-muted"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="w-24 text-right text-sm font-bold text-foreground tabular-nums">
                  {formatNPR(item.unitPrice * item.quantity, locale)}
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.variantId)}
                  aria-label={`Remove ${item.productName} from cart`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}

          <div className="pt-2">
            <Button asChild variant="outline">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4">
          <div className="space-y-5 rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Order Summary
            </h2>

            {/* Coupon Code */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <Label htmlFor="cart-coupon">Promo / Coupon Code</Label>
              <div className="flex gap-2">
                <Input
                  id="cart-coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="WELCOME10"
                />
                <Button type="submit" variant="outline">
                  Apply
                </Button>
              </div>
              {couponFeedback && (
                <p
                  role="status"
                  className={`text-xs font-medium ${
                    couponFeedback.valid ? "text-[#15803d]" : "text-destructive"
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}
              {couponCode && (
                <div className="flex items-center justify-between rounded-md bg-muted px-3 py-1.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                    <Tag className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {couponCode} applied
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            {/* Province Shipping Estimator */}
            <div className="space-y-2">
              <Label htmlFor="cart-province">Estimate Delivery Province</Label>
              <Select
                id="cart-province"
                value={shippingProvince}
                onChange={(e) => setShippingProvince(e.target.value)}
              >
                {NEPAL_PROVINCES.map((prov) => (
                  <option key={prov.id} value={prov.name}>
                    {prov.name} (Rs. {prov.baseShippingFee})
                  </option>
                ))}
              </Select>
              <p className="text-[11px] text-muted-foreground">
                Complimentary shipping on orders over Rs. 5,000.
              </p>
            </div>

            <Separator />

            <div className="space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">
                  {formatNPR(subtotal, locale)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#15803d]">
                  <span>Discount ({couponCode})</span>
                  <span className="font-medium">-{formatNPR(discountAmount, locale)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-foreground">
                  {shippingFee === 0 ? "Free" : formatNPR(shippingFee, locale)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between pt-1 text-base font-bold text-foreground">
                <span>Payable Total</span>
                <span>{formatNPR(grandTotal, locale)}</span>
              </div>
            </div>

            <Button asChild size="lg" className="w-full">
              <Link href="/checkout">
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
