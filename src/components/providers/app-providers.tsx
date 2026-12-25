"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import gsap from "gsap";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { CartItemDTO } from "@/types/ecommerce";
import type { SupportedLocale } from "@/lib/formatters";
import { calculateProvinceShippingFee } from "@/lib/nepal-locations";

interface CartContextValue {
  items: CartItemDTO[];
  itemCount: number;
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  shippingProvince: string;
  shippingFee: number;
  grandTotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: CartItemDTO) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { valid: boolean; message: string };
  removeCoupon: () => void;
  setShippingProvince: (province: string) => void;
}

interface StoreContextValue {
  locale: SupportedLocale;
  setLocale: (locale: SupportedLocale) => void;
  accountName: string | null;
  setAccountName: (name: string | null) => void;
  wishlistIds: string[];
  mergeWishlistIds: (ids: string[]) => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);
const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "shopify_np_cart_v1";
const GUEST_TOKEN_KEY = "shopify_np_guest_token_v1";
const LOCALE_STORAGE_KEY = "shopify_np_locale_v1";
const WISHLIST_STORAGE_KEY = "shopify_np_wishlist_v1";
const COUPON_STORAGE_KEY = "shopify_np_coupon_v1";

function getOrCreateGuestToken(): string {
  try {
    let token = localStorage.getItem(GUEST_TOKEN_KEY);
    if (!token) {
      token = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(GUEST_TOKEN_KEY, token);
    }
    return token;
  } catch {
    return "guest_fallback";
  }
}

const PREVIEW_COUPONS: Record<string, { type: "PERCENT" | "FIXED"; value: number; minOrder: number }> = {
  WELCOME10: { type: "PERCENT", value: 10, minOrder: 1500 },
  NEPAL500: { type: "FIXED", value: 500, minOrder: 4000 },
};

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 30_000, refetchOnWindowFocus: false },
        },
      })
  );

  const [items, setItems] = useState<CartItemDTO[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [shippingProvince, setShippingProvince] = useState<string>("Bagmati Province");
  const [locale, setLocaleState] = useState<SupportedLocale>("en");
  const [accountName, setAccountName] = useState<string | null>(null);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) setItems(JSON.parse(savedCart));

      const savedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (savedLocale === "en" || savedLocale === "ne") setLocaleState(savedLocale);

      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) setWishlistIds(JSON.parse(savedWishlist));

      const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
      if (savedCoupon) setCouponCode(savedCoupon);
    } catch {
      // Ignore storage parsing errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (couponCode) localStorage.setItem(COUPON_STORAGE_KEY, couponCode);
    else localStorage.removeItem(COUPON_STORAGE_KEY);
  }, [couponCode, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds, hydrated]);

  const mergeWishlistIds = useCallback((ids: string[]) => {
    setWishlistIds((current) => Array.from(new Set([...current, ...ids])));
  }, []);

  useEffect(() => {
    let active = true;
    async function loadAccountName() {
      try {
        const response = await fetch("/api/v1/account/profile");
        if (response.status === 401) return;
        if (!response.ok) {
          throw new Error(`Account profile request failed (${response.status}).`);
        }
        const result = await response.json();
        if (!result.success || typeof result.data?.name !== "string") {
          throw new Error("Account profile response was invalid.");
        }
        if (active) setAccountName(result.data.name);
      } catch (error) {
        console.error("Unable to load account name for the site header.", error);
      }
    }
    loadAccountName();
    return () => {
      active = false;
    };
  }, []);

  const setLocale = (next: SupportedLocale) => {
    setLocaleState(next);
    localStorage.setItem(LOCALE_STORAGE_KEY, next);
  };

  const addItem = (incoming: CartItemDTO) => {
    const el = document.getElementById("floating-cart-trigger");
    if (el) {
      gsap.fromTo(
        el,
        { scale: 1, x: 0 },
        { scale: 1.18, x: -8, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" }
      );
    }
    let nextQty = incoming.quantity;
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === incoming.variantId);
      if (existing) {
        nextQty = Math.min(existing.quantity + incoming.quantity, existing.maxStock);
        return prev.map((i) =>
          i.variantId === incoming.variantId ? { ...i, quantity: nextQty } : i
        );
      }
      return [...prev, incoming];
    });
    const guestToken = getOrCreateGuestToken();
    fetch("/api/v1/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        variantId: incoming.variantId,
        quantity: nextQty,
        guestToken,
      }),
    }).catch(() => null);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId
          ? { ...i, quantity: Math.min(quantity, i.maxStock) }
          : i
      )
    );
    const guestToken = getOrCreateGuestToken();
    fetch("/api/v1/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, quantity, guestToken }),
    }).catch(() => null);
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
    const guestToken = getOrCreateGuestToken();
    fetch(
      `/api/v1/cart?variantId=${encodeURIComponent(variantId)}&guestToken=${encodeURIComponent(guestToken)}`,
      { method: "DELETE" }
    ).catch(() => null);
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode(null);
    const guestToken = getOrCreateGuestToken();
    fetch(`/api/v1/cart?guestToken=${encodeURIComponent(guestToken)}`, {
      method: "DELETE",
    }).catch(() => null);
  };

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const discountAmount = useMemo(() => {
    if (!couponCode) return 0;
    const rule = PREVIEW_COUPONS[couponCode.toUpperCase()];
    if (!rule || subtotal < rule.minOrder) return 0;
    if (rule.type === "PERCENT") {
      return Math.round((subtotal * rule.value) / 100);
    }
    return Math.min(rule.value, subtotal);
  }, [couponCode, subtotal]);

  const applyCoupon = (rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    const rule = PREVIEW_COUPONS[normalized];
    if (!rule) {
      return { valid: false, message: "Invalid or expired coupon code. Try WELCOME10." };
    }
    if (subtotal < rule.minOrder) {
      return {
        valid: false,
        message: `Minimum order of Rs. ${rule.minOrder.toLocaleString("en-IN")} required for ${normalized}.`,
      };
    }
    setCouponCode(normalized);
    return { valid: true, message: `Coupon ${normalized} applied.` };
  };

  const removeCoupon = () => setCouponCode(null);

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee = useMemo(() => {
    if (items.length === 0) return 0;
    return calculateProvinceShippingFee(shippingProvince, discountedSubtotal);
  }, [items.length, shippingProvince, discountedSubtotal]);

  const grandTotal = discountedSubtotal + shippingFee;
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const toggleWishlist = (productId: string) => {
    const exists = wishlistIds.includes(productId);
    setWishlistIds((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    fetch("/api/v1/account/wishlist", {
      method: exists ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    }).catch(() => null);
  };

  const isWishlisted = (productId: string) => wishlistIds.includes(productId);

  return (
    <QueryClientProvider client={queryClient}>
      <StoreContext.Provider
        value={{
          locale,
          setLocale,
          accountName,
          setAccountName,
          wishlistIds,
          mergeWishlistIds,
          toggleWishlist,
          isWishlisted,
        }}
      >
        <CartContext.Provider
          value={{
            items,
            itemCount,
            subtotal,
            couponCode,
            discountAmount,
            shippingProvince,
            shippingFee,
            grandTotal,
            isCartOpen,
            openCart: () => setIsCartOpen(true),
            closeCart: () => setIsCartOpen(false),
            toggleCart: () => setIsCartOpen((prev) => !prev),
            addItem,
            updateQuantity,
            removeItem,
            clearCart,
            applyCoupon,
            removeCoupon,
            setShippingProvince,
          }}
        >
          {children}
        </CartContext.Provider>
      </StoreContext.Provider>
    </QueryClientProvider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within AppProviders");
  return ctx;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within AppProviders");
  return ctx;
}
