"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/components/providers/app-providers";
import { formatDateTime, formatNPR } from "@/lib/formatters";
import { NEPAL_PROVINCES, getDistrictsByProvince } from "@/lib/nepal-locations";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AddressDTO, OrderDTO, ProductDTO } from "@/types/ecommerce";

const ORDER_LIFECYCLE_LABELS = [
  "PENDING_PAYMENT",
  "PAYMENT_VERIFICATION",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

const ACCOUNT_TAB_VALUES = [
  "orders",
  "profile",
  "addresses",
  "payments",
  "wishlist",
  "security",
] as const;
type AccountTab = (typeof ACCOUNT_TAB_VALUES)[number];

function getAccountTab(value: string | null): AccountTab {
  return ACCOUNT_TAB_VALUES.find((tab) => tab === value) ?? "orders";
}

export default function AccountPage() {
  const router = useRouter();
  const { wishlistIds, mergeWishlistIds, setAccountName, locale } = useStore();
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    phone?: string | null;
    role: string;
  } | null>(null);
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [addresses, setAddresses] = useState<AddressDTO[]>([]);
  const [wishlistCatalog, setWishlistCatalog] = useState<ProductDTO[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(true);
  const [wishlistError, setWishlistError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AccountTab>("orders");

  // Address form state
  const [addrProvince, setAddrProvince] = useState("Bagmati Province");
  const [addrDistrict, setAddrDistrict] = useState("Kathmandu");
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrFullName, setAddrFullName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrMunicipality, setAddrMunicipality] = useState("");
  const [addrWard, setAddrWard] = useState("");
  const [addrStreet, setAddrStreet] = useState("");

  // Profile edit state
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    const syncTabWithUrl = () => {
      const requestedTab = new URLSearchParams(window.location.search).get("tab");
      setActiveTab(getAccountTab(requestedTab));
    };
    syncTabWithUrl();
    window.addEventListener("popstate", syncTabWithUrl);
    return () => window.removeEventListener("popstate", syncTabWithUrl);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadAccount() {
      try {
        const res = await fetch("/api/v1/account/overview");
        if (res.ok) {
          const json = await res.json();
          if (active && json.success) {
            setUser(json.data.user);
            setAccountName(json.data.user?.name ?? null);
            setProfileName(json.data.user?.name ?? "");
            setProfilePhone(json.data.user?.phone ?? "");
            setOrders(json.data.orders ?? []);
            setAddresses(json.data.addresses ?? []);
          }
        }
      } catch {
        // Handled cleanly in UI when unauthenticated or DB pending
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAccount();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadWishlist() {
      try {
        const [wishlistResponse, productsResponse] = await Promise.all([
          fetch("/api/v1/account/wishlist"),
          fetch("/api/v1/products?limit=50"),
        ]);
        if (!productsResponse.ok) {
          throw new Error(
            `Product catalog request failed (${productsResponse.status}).`
          );
        }
        const productsResult = await productsResponse.json();
        if (!productsResult.success || !Array.isArray(productsResult.data)) {
          throw new Error("Product catalog response was invalid.");
        }
        if (active) setWishlistCatalog(productsResult.data);

        if (wishlistResponse.status === 401) return;
        if (!wishlistResponse.ok) {
          throw new Error(`Wishlist request failed (${wishlistResponse.status}).`);
        }
        const wishlistResult = await wishlistResponse.json();
        if (!wishlistResult.success || !Array.isArray(wishlistResult.data)) {
          throw new Error("Wishlist response was invalid.");
        }
        if (active) mergeWishlistIds(wishlistResult.data);
      } catch (error) {
        console.error("Unable to load account wishlist.", error);
        if (active) {
          setWishlistError(
            "Unable to load your wishlist. Please refresh and try again."
          );
        }
      } finally {
        if (active) setWishlistLoading(false);
      }
    }

    loadWishlist();
    return () => {
      active = false;
    };
  }, [mergeWishlistIds]);

  const wishlistedProducts = wishlistCatalog.filter((p) =>
    wishlistIds.includes(p.id)
  );

  const handleLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" }).catch(() => null);
    setUser(null);
    setAccountName(null);
    router.push("/auth/login");
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    const res = await fetch("/api/v1/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addrLabel,
        fullName: addrFullName,
        phone: addrPhone,
        province: addrProvince,
        district: addrDistrict,
        municipality: addrMunicipality,
        wardNumber: addrWard,
        streetAddress: addrStreet,
        isDefault: addresses.length === 0,
      }),
    }).catch(() => null);

    if (res && res.ok) {
      const json = await res.json();
      setAddresses((prev) => [json.data, ...prev]);
      setAddrFullName("");
      setAddrPhone("");
      setAddrMunicipality("");
      setAddrWard("");
      setAddrStreet("");
      setStatusMessage("Address saved to your profile.");
    } else {
      setStatusMessage("Sign in with an active database session to save addresses.");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    const res = await fetch("/api/v1/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    }).catch(() => null);
    if (res && res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setStatusMessage("Password updated successfully.");
    } else {
      const json = await res?.json().catch(() => null);
      setStatusMessage(json?.error?.message ?? "Unable to update password.");
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    const res = await fetch("/api/v1/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: profileName,
        phone: profilePhone,
        preferredLanguage: locale,
      }),
    }).catch(() => null);

    if (res && res.ok) {
      const json = await res.json();
      setUser((prev) => (prev ? { ...prev, ...json.data } : prev));
      setAccountName(json.data?.name ?? profileName);
      setStatusMessage("Profile information updated.");
    } else {
      const json = await res?.json().catch(() => null);
      setStatusMessage(json?.error?.message ?? "Unable to update profile.");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/v1/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    }).catch(() => null);
    if (res && res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      setStatusMessage("Address removed.");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-muted-foreground">
        Loading your account...
      </div>
    );
  }

  return (
    <div className="wp-account-page mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Customer Portal
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
            {user ? `Welcome, ${user.name}` : "My Account"}
          </h1>
        </div>

        {user ? (
          <div className="flex items-center gap-3">
            {user.role === "ADMIN" && (
              <Button asChild variant="accent" size="sm">
                <Link href="/admin">Open Admin Dashboard</Link>
              </Button>
            )}
            <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Button asChild size="sm">
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/auth/register">Create Account</Link>
            </Button>
          </div>
        )}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="mt-6 rounded-md border border-border bg-card px-4 py-3 text-sm font-medium text-foreground"
        >
          {statusMessage}
        </div>
      )}

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          const nextTab = getAccountTab(value);
          setActiveTab(nextTab);
          const url = new URL(window.location.href);
          url.searchParams.set("tab", nextTab);
          window.history.replaceState(null, "", url);
        }}
        className="mt-8"
      >
        <TabsList className="flex h-auto flex-wrap gap-1">
          <TabsTrigger value="orders" className="gap-1.5">
            <Package className="h-3.5 w-3.5" aria-hidden="true" />
            Orders &amp; Tracking
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-1.5">
            <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="addresses" className="gap-1.5">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Addresses
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-1.5">
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            Payment History
          </TabsTrigger>
          <TabsTrigger value="wishlist" className="gap-1.5">
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            Wishlist ({wishlistedProducts.length})
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5">
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            Password
          </TabsTrigger>
        </TabsList>

        {/* Orders & Tracking Tab */}
        <TabsContent value="orders" className="space-y-6">
          {!user ? (
            <div className="rounded-lg border border-border bg-card p-8 text-center">
              <h2 className="font-display text-2xl font-semibold text-foreground">
                Sign in to View Orders &amp; Live Tracking
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Access your complete order history, shipping tracking numbers, and
                payment receipts.
              </p>
              <Button asChild className="mt-5">
                <Link href="/auth/login">Sign In to Account</Link>
              </Button>
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-8 text-center">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t placed any orders yet.
              </p>
              <Button asChild className="mt-4">
                <Link href="/products">Start Shopping</Link>
              </Button>
            </div>
          ) : (
            orders.map((order) => {
              const currentStepIndex = ORDER_LIFECYCLE_LABELS.indexOf(
                order.status as (typeof ORDER_LIFECYCLE_LABELS)[number]
              );
              return (
                <article
                  key={order.id}
                  className="space-y-5 rounded-lg border border-border bg-card p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Order {order.orderNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Placed {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{order.paymentMethod}</Badge>
                      <Badge variant="accent">{order.status.replaceAll("_", " ")}</Badge>
                      <span className="font-bold text-foreground tabular-nums">
                        {formatNPR(order.grandTotal, locale)}
                      </span>
                    </div>
                  </div>

                  {/* Order Tracking Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
                        Order Tracking
                      </span>
                      {order.trackingNumber && (
                        <span className="text-muted-foreground">
                          {order.carrierName ?? "Courier"} · Tracking:{" "}
                          <strong className="text-foreground">{order.trackingNumber}</strong>
                        </span>
                      )}
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{
                          width: `${
                            currentStepIndex >= 0
                              ? Math.round(
                                  ((currentStepIndex + 1) /
                                    ORDER_LIFECYCLE_LABELS.length) *
                                    100
                                )
                              : 10
                          }%`,
                        }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
                      {ORDER_LIFECYCLE_LABELS.map((step, idx) => {
                        const completed =
                          currentStepIndex >= 0 && idx <= currentStepIndex;
                        return (
                          <div
                            key={step}
                            className={`rounded-sm border px-2 py-1.5 text-center text-[10px] font-semibold uppercase tracking-wide ${
                              completed
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-muted/40 text-muted-foreground"
                            }`}
                          >
                            {step.replaceAll("_", " ")}
                          </div>
                        );
                      })}
                    </div>
                    {Array.isArray((order as any).statusHistory) &&
                      (order as any).statusHistory.length > 0 && (
                        <div className="mt-3 rounded-md border border-border bg-muted/30 p-3">
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Tracking History
                          </p>
                          <ul className="space-y-1.5 text-xs">
                            {(order as any).statusHistory.map((h: any) => (
                              <li
                                key={h.id}
                                className="flex flex-wrap items-center justify-between gap-2 text-foreground"
                              >
                                <span>
                                  <strong className="font-semibold">
                                    {String(h.toStatus).replaceAll("_", " ")}
                                  </strong>
                                  {h.note ? ` — ${h.note}` : ""}
                                </span>
                                <span className="text-[11px] text-muted-foreground tabular-nums">
                                  {formatDateTime(h.createdAt)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>

                  {/* Line Items */}
                  <div className="space-y-2 border-t border-border pt-4 text-sm">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.productName} ({item.variantName}) × {item.quantity}
                        </span>
                        <span className="font-medium tabular-nums">
                          {formatNPR(item.lineTotal, locale)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Expandable Order Details & History */}
                  <div className="border-t border-border pt-3">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedOrderId((prev) =>
                          prev === order.id ? null : order.id
                        )
                      }
                    >
                      {expandedOrderId === order.id
                        ? "Hide Order Details & History"
                        : "View Full Order Details & History"}
                    </Button>

                    {expandedOrderId === order.id && (
                      <div className="mt-4 grid grid-cols-1 gap-4 rounded-md bg-muted/40 p-4 text-xs sm:grid-cols-2">
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-foreground">
                            Shipping Destination
                          </p>
                          <p className="mt-1 text-muted-foreground">
                            {order.shippingAddress.fullName} · {order.shippingAddress.phone}
                          </p>
                          <p className="text-muted-foreground">
                            {order.shippingAddress.streetAddress}, Ward{" "}
                            {order.shippingAddress.wardNumber},{" "}
                            {order.shippingAddress.municipality},{" "}
                            {order.shippingAddress.district},{" "}
                            {order.shippingAddress.province}
                          </p>
                          <div className="mt-2 space-y-0.5 tabular-nums text-muted-foreground">
                            <p>Subtotal: {formatNPR(order.subtotal, locale)}</p>
                            <p>Discount: -{formatNPR(order.discountTotal, locale)}</p>
                            <p>Shipping: {formatNPR(order.shippingFee, locale)}</p>
                            <p className="font-semibold text-foreground">
                              Total: {formatNPR(order.grandTotal, locale)}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-foreground">
                            Status Timeline
                          </p>
                          <ul className="mt-2 space-y-1.5">
                            {order.timeline.map((ev, i) => (
                              <li key={i} className="text-muted-foreground">
                                <strong className="text-foreground">
                                  {ev.status.replaceAll("_", " ")}
                                </strong>{" "}
                                — {ev.note} ({formatDateTime(ev.createdAt)})
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </TabsContent>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <div className="max-w-xl rounded-lg border border-border bg-card p-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Personal Information
            </h2>
            {user ? (
              <form onSubmit={handleProfileUpdate} className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-name">Full Name</Label>
                  <Input
                    id="prof-name"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-email">Email Address</Label>
                  <Input id="prof-email" value={user.email} disabled />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-phone">Nepal Mobile Number</Label>
                  <Input
                    id="prof-phone"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                  />
                </div>
                <div className="flex items-center justify-between pt-2">
                  <Badge variant="outline">Role: {user.role}</Badge>
                  <Button type="submit">Save Profile</Button>
                </div>
              </form>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Sign in to view and edit your customer profile.
              </p>
            )}
          </div>
        </TabsContent>

        {/* Saved Addresses Tab */}
        <TabsContent value="addresses" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Saved Nepal Addresses
            </h2>
            {addresses.length === 0 ? (
              <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
                No saved addresses yet. Add your primary delivery address on the right.
              </div>
            ) : (
              addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-lg border border-border bg-card p-5 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">{addr.label}</span>
                    <div className="flex items-center gap-2">
                      {addr.isDefault && <Badge variant="accent">Default</Badge>}
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-xs font-medium text-destructive hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 font-medium text-foreground">
                    {addr.fullName} · {addr.phone}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    {addr.streetAddress}, Ward {addr.wardNumber},{" "}
                    {addr.municipality}, {addr.district}, {addr.province}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleSaveAddress}
            className="space-y-4 rounded-lg border border-border bg-card p-6 lg:col-span-6"
          >
            <h3 className="font-display text-xl font-semibold text-foreground">
              Add New Address
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="addr-label">Label</Label>
                <Input
                  id="addr-label"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-name">Recipient Name</Label>
                <Input
                  id="addr-name"
                  value={addrFullName}
                  onChange={(e) => setAddrFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-phone">Mobile Phone</Label>
                <Input
                  id="addr-phone"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-prov">Province</Label>
                <Select
                  id="addr-prov"
                  value={addrProvince}
                  onChange={(e) => {
                    const p = e.target.value;
                    setAddrProvince(p);
                    const d = getDistrictsByProvince(p);
                    if (d[0]) setAddrDistrict(d[0]);
                  }}
                >
                  {NEPAL_PROVINCES.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-dist">District</Label>
                <Select
                  id="addr-dist"
                  value={addrDistrict}
                  onChange={(e) => setAddrDistrict(e.target.value)}
                >
                  {getDistrictsByProvince(addrProvince).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-muni">Municipality</Label>
                <Input
                  id="addr-muni"
                  value={addrMunicipality}
                  onChange={(e) => setAddrMunicipality(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="addr-ward">Ward No.</Label>
                <Input
                  id="addr-ward"
                  value={addrWard}
                  onChange={(e) => setAddrWard(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="addr-street">Detailed Street / Tole</Label>
                <Input
                  id="addr-street"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit">Save Address</Button>
          </form>
        </TabsContent>

        {/* Payment History Tab */}
        <TabsContent value="payments">
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="mb-4 font-display text-2xl font-semibold text-foreground">
              Payment History
            </h2>
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No payment transactions recorded yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.orderNumber}</TableCell>
                      <TableCell>{order.paymentMethod}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{order.paymentStatus}</Badge>
                      </TableCell>
                      <TableCell>{formatDateTime(order.createdAt)}</TableCell>
                      <TableCell className="text-right font-semibold tabular-nums">
                        {formatNPR(order.grandTotal, locale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* Wishlist Tab */}
        <TabsContent value="wishlist">
          {wishlistLoading ? (
            <div className="rounded-lg border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              Loading your wishlist...
            </div>
          ) : wishlistError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive bg-card p-6 text-sm text-destructive"
            >
              {wishlistError}
            </div>
          ) : wishlistedProducts.length === 0 ? (
            <div className="rounded-lg border border-border bg-card p-10 text-center">
              <p className="text-sm text-muted-foreground">
                Your wishlist is empty. Tap the heart icon on any product to save it here.
              </p>
              <Button asChild className="mt-4">
                <Link href="/products">Explore Products</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {wishlistedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Password Tab */}
        <TabsContent value="security">
          <form
            onSubmit={handlePasswordChange}
            className="max-w-md space-y-4 rounded-lg border border-border bg-card p-6"
          >
            <h2 className="font-display text-2xl font-semibold text-foreground">
              Change Password
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="curr-pass">Current Password</Label>
              <Input
                id="curr-pass"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-pass">New Password</Label>
              <Input
                id="new-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <Button type="submit">Update Password</Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}
