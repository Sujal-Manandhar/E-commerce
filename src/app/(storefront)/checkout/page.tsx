"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { checkoutSchema, type CheckoutInput } from "@/validators/ecommerce";
import { useCart, useStore } from "@/components/providers/app-providers";
import { formatNPR } from "@/lib/formatters";
import {
  getDistrictsByProvince,
  NEPAL_PROVINCES,
} from "@/lib/nepal-locations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const PAYMENT_OPTIONS = [
  {
    id: "ESEWA" as const,
    name: "eSewa Mobile Wallet",
    subtitle: "Instant redirect & server-verified signature",
  },
  {
    id: "KHALTI" as const,
    name: "Khalti Digital Wallet",
    subtitle: "Pay via Khalti app, ConnectIPS, or cards",
  },
  {
    id: "FONEPAY" as const,
    name: "Fonepay QR",
    subtitle: "Scan via any Nepali mobile banking app",
  },
  {
    id: "COD" as const,
    name: "Cash on Delivery (COD)",
    subtitle: "Pay cash or QR at your doorstep across Nepal",
  },
];

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    couponCode,
    discountAmount,
    shippingProvince,
    shippingFee,
    grandTotal,
    applyCoupon,
    setShippingProvince,
    clearCart,
  } = useCart();
  const { locale } = useStore();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/v1/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && !json?.data?.user) {
          router.replace("/auth/login?next=/checkout");
        }
      })
      .catch(() => null);
  }, [router]);

  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const [checkoutMode, setCheckoutMode] = useState<"guest" | "account">("guest");
  const [couponField, setCouponField] = useState(couponCode ?? "");
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    paymentMethod: string;
    total: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      province: shippingProvince || "Bagmati Province",
      district: "Kathmandu",
      paymentMethod: "ESEWA",
      couponCode: couponCode ?? "",
    },
  });

  const selectedProvince = watch("province");
  const selectedPayment = watch("paymentMethod");

  const availableDistricts = useMemo(
    () => getDistrictsByProvince(selectedProvince),
    [selectedProvince]
  );

  const errorEntries = Object.entries(errors).filter(
    (entry): entry is [string, { message?: string }] => Boolean(entry[1]?.message)
  );

  const onInvalid = () => {
    setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 50);
  };

  const onSubmit = async (values: CheckoutInput) => {
    setServerError(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/v1/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          couponCode: couponCode ?? values.couponCode,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const gateway = data?.data?.gateway;

        // 1. eSewa v2 requires auto-submitting an HTML POST form with HMAC signature
        if (gateway?.formAction && gateway?.formFields) {
          const form = document.createElement("form");
          form.method = "POST";
          form.action = gateway.formAction;
          Object.entries(gateway.formFields as Record<string, string>).forEach(
            ([key, val]) => {
              const input = document.createElement("input");
              input.type = "hidden";
              input.name = key;
              input.value = val;
              form.appendChild(input);
            }
          );
          document.body.appendChild(form);
          form.submit();
          return;
        }

        // 2. Khalti / Fonepay redirect URL
        if (gateway?.redirectUrl) {
          window.location.href = gateway.redirectUrl;
          return;
        }

        // 3. Explicit credential notice if Khalti/Fonepay keys are missing in .env
        if (gateway?.requiresCredentialsNotice) {
          setServerError(
            `Order ${data.data.orderNumber} saved (${values.paymentMethod} pending). ${gateway.requiresCredentialsNotice}`
          );
          return;
        }

        // 4. Cash on Delivery (COD) confirmed
        setConfirmedOrder({
          orderNumber: data?.data?.orderNumber ?? "SHP-ORDER",
          paymentMethod: values.paymentMethod,
          total: data?.data?.grandTotal ?? grandTotal,
        });
        clearCart();
      } else {
        const errData = await response.json().catch(() => null);
        setServerError(errData?.error?.message ?? "Unable to process checkout.");
      }
    } catch {
      setServerError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-card p-8 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#15803d]/10 text-[#15803d]">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Order Confirmation
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Thank You for Your Order
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Order <strong className="text-foreground">{confirmedOrder.orderNumber}</strong>{" "}
            has been recorded via{" "}
            <strong className="text-foreground">{confirmedOrder.paymentMethod}</strong>{" "}
            for{" "}
            <strong className="text-foreground tabular-nums">
              {formatNPR(confirmedOrder.total, locale)}
            </strong>
            .
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/account">Track Order in Account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-foreground">
          No Items to Checkout
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add products to your cart before proceeding to checkout.
        </p>
        <Button asChild className="mt-6">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="wp-checkout-page mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Secure Checkout
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Delivery &amp; Payment
          </h1>
        </div>

        {/* Guest vs Registered Toggle */}
        <div className="inline-flex rounded-md border border-border bg-card p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setCheckoutMode("guest")}
            className={`rounded-sm px-3 py-1.5 transition-colors ${
              checkoutMode === "guest"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Guest Checkout
          </button>
          <Link
            href="/auth/login?next=/checkout"
            className="rounded-sm px-3 py-1.5 text-muted-foreground hover:text-foreground"
          >
            Sign In for Saved Addresses
          </Link>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        noValidate
        className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        <div className="space-y-8 lg:col-span-7">
          {/* Focusable Error Summary */}
          {errorEntries.length > 0 && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              aria-labelledby="checkout-error-title"
              className="rounded-lg border border-destructive bg-destructive/5 p-4 text-sm text-destructive"
            >
              <div className="flex items-center gap-2 font-semibold" id="checkout-error-title">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                Please fix {errorEntries.length} field{errorEntries.length > 1 ? "s" : ""} before placing your order:
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                {errorEntries.map(([field, err]) => (
                  <li key={field}>
                    <a href={`#${field}`} className="underline">
                      {err.message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {serverError && (
            <div role="alert" className="rounded-lg border border-destructive bg-destructive/5 p-4 text-sm font-medium text-destructive">
              {serverError}
            </div>
          )}

          {/* Customer Contact */}
          <section className="space-y-4 rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              1. Customer Information
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  {...register("fullName")}
                  placeholder="e.g. Aarav Shrestha"
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? "fullName-error" : undefined}
                />
                {errors.fullName && (
                  <p id="fullName-error" className="text-xs text-destructive">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number (Nepal)</Label>
                <Input
                  id="phone"
                  type="tel"
                  {...register("phone")}
                  placeholder="98XXXXXXXX"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                />
                {errors.phone && (
                  <p id="phone-error" className="text-xs text-destructive">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email && (
                  <p id="email-error" className="text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Nepal Delivery Address */}
          <section className="space-y-4 rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              2. Nepal Delivery Address
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="province">Province</Label>
                <Select
                  id="province"
                  {...register("province", {
                    onChange: (e) => {
                      const nextProv = e.target.value;
                      setShippingProvince(nextProv);
                      const districts = getDistrictsByProvince(nextProv);
                      if (districts[0]) setValue("district", districts[0]);
                    },
                  })}
                  aria-invalid={!!errors.province}
                >
                  {NEPAL_PROVINCES.map((prov) => (
                    <option key={prov.id} value={prov.name}>
                      {prov.name}
                    </option>
                  ))}
                </Select>
                {errors.province && (
                  <p className="text-xs text-destructive">{errors.province.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="district">District</Label>
                <Select
                  id="district"
                  {...register("district")}
                  aria-invalid={!!errors.district}
                >
                  {availableDistricts.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </Select>
                {errors.district && (
                  <p className="text-xs text-destructive">{errors.district.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="municipality">Municipality / Rural Municipality</Label>
                <Input
                  id="municipality"
                  {...register("municipality")}
                  placeholder="e.g. Lalitpur Metropolitan City"
                  aria-invalid={!!errors.municipality}
                  aria-describedby={errors.municipality ? "municipality-error" : undefined}
                />
                {errors.municipality && (
                  <p id="municipality-error" className="text-xs text-destructive">
                    {errors.municipality.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wardNumber">Ward Number</Label>
                <Input
                  id="wardNumber"
                  {...register("wardNumber")}
                  placeholder="e.g. 3"
                  aria-invalid={!!errors.wardNumber}
                  aria-describedby={errors.wardNumber ? "wardNumber-error" : undefined}
                />
                {errors.wardNumber && (
                  <p id="wardNumber-error" className="text-xs text-destructive">
                    {errors.wardNumber.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="streetAddress">Detailed Delivery Address (Tole / Street / House No.)</Label>
                <Input
                  id="streetAddress"
                  {...register("streetAddress")}
                  placeholder="e.g. Jhamsikhel Road, House #42 near St. Mary's"
                  aria-invalid={!!errors.streetAddress}
                  aria-describedby={errors.streetAddress ? "streetAddress-error" : undefined}
                />
                {errors.streetAddress && (
                  <p id="streetAddress-error" className="text-xs text-destructive">
                    {errors.streetAddress.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="notes">Delivery Instructions (Optional)</Label>
                <Textarea
                  id="notes"
                  {...register("notes")}
                  placeholder="Preferred delivery window or landmark..."
                />
              </div>
            </div>
          </section>

          {/* Payment Method Selection */}
          <section className="space-y-4 rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              3. Payment Method
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = selectedPayment === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                      active
                        ? "border-primary bg-muted/60"
                        : "border-border bg-card hover:bg-muted/30"
                    }`}
                  >
                    <input
                      type="radio"
                      value={opt.id}
                      {...register("paymentMethod")}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <div className="space-y-1">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        {opt.id === "COD" ? (
                          <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
                        ) : (
                          <Smartphone className="h-4 w-4 text-accent" aria-hidden="true" />
                        )}
                        {opt.name}
                      </span>
                      <p className="text-xs text-muted-foreground">{opt.subtitle}</p>
                    </div>
                  </label>
                );
              })}
            </div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-[#15803d]" aria-hidden="true" />
              All digital wallet transactions are verified server-side before order confirmation.
            </p>
          </section>
        </div>

        {/* Right Column: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-5 rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Order Summary
            </h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {item.productName}{" "}
                      <span className="text-muted-foreground">× {item.quantity}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{item.variantName}</p>
                  </div>
                  <span className="font-semibold text-foreground tabular-nums">
                    {formatNPR(item.unitPrice * item.quantity, locale)}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            {/* Coupon Apply */}
            <div className="space-y-2">
              <Label htmlFor="checkout-coupon">Coupon Code</Label>
              <div className="flex gap-2">
                <Input
                  id="checkout-coupon"
                  value={couponField}
                  onChange={(e) => setCouponField(e.target.value)}
                  placeholder="WELCOME10"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const res = applyCoupon(couponField);
                    setCouponMessage(res.message);
                  }}
                >
                  Apply
                </Button>
              </div>
              {couponMessage && (
                <p className="text-xs text-muted-foreground">{couponMessage}</p>
              )}
            </div>

            <Separator />

            <div className="space-y-2 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatNPR(subtotal, locale)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#15803d]">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatNPR(discountAmount, locale)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Shipping ({selectedProvince})
                </span>
                <span>{shippingFee === 0 ? "Free" : formatNPR(shippingFee, locale)}</span>
              </div>
              <Separator />
              <div className="flex justify-between pt-1 text-base font-bold text-foreground">
                <span>Total Payable</span>
                <span>{formatNPR(grandTotal, locale)}</span>
              </div>
            </div>

            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {submitting ? "Processing Order..." : `Confirm & Pay ${formatNPR(grandTotal, locale)}`}
            </Button>
          </div>
        </aside>
      </form>
    </div>
  );
}
