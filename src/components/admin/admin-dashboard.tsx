"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  FolderTree,
  LogOut,
  Package,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { formatDateTime, formatNPR } from "@/lib/formatters";
import { INDUSTRY_PRESETS } from "@/lib/industry-presets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Textarea } from "@/components/ui/textarea";

const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAYMENT_VERIFICATION",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED_OR_REFUNDED",
] as const;

const SELECTABLE_SPEC_PREFIX = "__option__:";

interface OverviewData {
  kpis: {
    totalSales: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
    pendingOrders: number;
    completedOrders: number;
  };
  salesSeries: { date: string; revenue: number; orders: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    status: string;
    paymentMethod: string;
    grandTotal: number;
    customerEmail: string;
    createdAt: string;
  }[];
}

interface AdminProductRow {
  id: string;
  name: string;
  sku: string;
  basePrice: number;
  discountPrice: number | null;
  categoryName: string;
  isActive: boolean;
  isFeatured: boolean;
  totalStock: number;
  variants: { id: string; name: string; sku: string; quantityOnHand: number }[];
}

interface AdminCategoryRow {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  grandTotal: number;
  customerName: string;
  customerEmail: string;
  trackingNumber: string;
  carrierName: string;
  itemsCount: number;
  createdAt: string;
}

interface AdminCustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  isActive: boolean;
  orderCount: number;
}

interface AdminCouponRow {
  id: string;
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
}

interface AdminReviewRow {
  id: string;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  user: { name: string; email: string };
  product: { name: string };
}

export function AdminDashboard() {
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [categories, setCategories] = useState<AdminCategoryRow[]>([]);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponRow[]>([]);
  const [reviews, setReviews] = useState<AdminReviewRow[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Add Product form state
  const [prodName, setProdName] = useState("");
  const [prodSku, setProdSku] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodDiscount, setProdDiscount] = useState("");
  const [prodCategory, setProdCategory] = useState("");
  const [prodStock, setProdStock] = useState("15");
  const [prodImage, setProdImage] = useState("/images/prod-shawl.svg");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [prodShortDesc, setProdShortDesc] = useState("");
  const [prodDesc, setProdDesc] = useState("");

  const normalizedProductSearch = productSearch.trim().toLowerCase();
  const filteredAdminProducts = products.filter((product) =>
    `${product.name} ${product.sku} ${product.categoryName}`
      .toLowerCase()
      .includes(normalizedProductSearch)
  );

  // Order tracking inputs map
  const [trackingDrafts, setTrackingDrafts] = useState<
    Record<string, { carrierName: string; trackingNumber: string }>
  >({});

  // Add Category state
  const [catName, setCatName] = useState("");
  const [catParentId, setCatParentId] = useState("");
  const [selectedPreset, setSelectedPreset] = useState(INDUSTRY_PRESETS[0].key);
  const [importingPreset, setImportingPreset] = useState(false);

  const handleImportPreset = async () => {
    setImportingPreset(true);
    try {
      const res = await fetch("/api/v1/admin/presets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetKey: selectedPreset, replaceExisting: false }),
      });
      if (res.ok) {
        notify("Industry preset categories imported.");
        loadAll();
      } else {
        notify("Failed to import preset.");
      }
    } finally {
      setImportingPreset(false);
    }
  };

  // Add Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"PERCENTAGE" | "FIXED">("PERCENTAGE");
  const [couponVal, setCouponVal] = useState("10");
  const [couponMin, setCouponMin] = useState("1000");
  const [couponExpiry, setCouponExpiry] = useState("");

  // Settings state
  const [announcementText, setAnnouncementText] = useState("");
  const [defaultShippingFee, setDefaultShippingFee] = useState("150");
  const [freeThreshold, setFreeThreshold] = useState("5000");
  const [paymentMethods, setPaymentMethods] = useState({
    ESEWA: true,
    KHALTI: true,
    FONEPAY: true,
    COD: true,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, pr, ca, or, cu, co, rv, st] = await Promise.all([
        fetch("/api/v1/admin/overview").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/products").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/categories").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/orders").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/customers").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/coupons").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/reviews").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/v1/admin/settings").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (ov?.data) setOverview(ov.data);
      if (pr?.data) setProducts(pr.data);
      if (ca?.data) {
        setCategories(ca.data);
        if (ca.data[0]) {
          setProdCategory((prev) => prev || ca.data[0].id);
        }
      }
      if (or?.data) setOrders(or.data);
      if (cu?.data) setCustomers(cu.data);
      if (co?.data) setCoupons(co.data);
      if (rv?.data) setReviews(rv.data);
      if (st?.data) {
        setAnnouncementText(st.data.announcementText ?? "");
        setDefaultShippingFee(String(st.data.defaultShippingFee ?? 150));
        setFreeThreshold(String(st.data.freeShippingThreshold ?? 5000));
        if (st.data.enabledPaymentMethods) {
          setPaymentMethods(st.data.enabledPaymentMethods);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: prodName,
        sku: prodSku,
        basePrice: Number(prodPrice),
        discountPrice: prodDiscount ? Number(prodDiscount) : null,
        categoryId: prodCategory,
        stock: Number(prodStock),
        imageUrl: prodImage,
        shortDescription: prodShortDesc,
        description: prodDesc,
      }),
    });
    if (res.ok) {
      setProdName("");
      setProdSku("");
      setProdPrice("");
      setProdDiscount("");
      setProdShortDesc("");
      setProdDesc("");
      notify("Product created in database.");
      loadAll();
    } else {
      const json = await res.json().catch(() => null);
      notify(json?.error?.message ?? "Failed to create product.");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/v1/admin/products/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Product deleted.");
      loadAll();
    }
  };

  // Edit product modal state
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDiscount, setEditDiscount] = useState("");
  const [editRating, setEditRating] = useState("4.8");
  const [editVariants, setEditVariants] = useState<
    { id?: string; color: string; size: string; stock: string }[]
  >([]);
  const [editSpecs, setEditSpecs] = useState<
    { key: string; value: string; selectable: boolean }[]
  >([]);
  const [editImages, setEditImages] = useState<{ url: string; altText: string }[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const descriptionTextareaRef = useRef<HTMLTextAreaElement>(null);

  const insertDescriptionBullet = () => {
    const textarea = descriptionTextareaRef.current;
    if (!textarea) return;

    const text = textarea.value;
    const cursor = textarea.selectionStart;
    const lineStart = text.lastIndexOf("\n", Math.max(0, cursor - 1)) + 1;
    const nextLineBreak = text.indexOf("\n", cursor);
    const lineEnd = nextLineBreak < 0 ? text.length : nextLineBreak;
    const line = text.slice(lineStart, lineEnd);
    const existingBullet = line.match(/^(\s*)(?:[-*•]|\d+[.)])\s+/);

    if (existingBullet) {
      const position = lineStart + existingBullet[0].length;
      textarea.focus();
      textarea.setSelectionRange(position, position);
      return;
    }

    const indentation = line.match(/^\s*/)?.[0].length ?? 0;
    const insertionPoint = lineStart + indentation;
    const updatedText = `${text.slice(0, insertionPoint)}• ${text.slice(insertionPoint)}`;
    setEditDesc(updatedText);
    requestAnimationFrame(() => {
      textarea.focus();
      const position = insertionPoint + 2;
      textarea.setSelectionRange(position, position);
    });
  };

  const openEditProduct = (prod: any) => {
    setEditingProduct(prod);
    setEditName(prod.name ?? "");
    setEditCategoryId(prod.categoryId ?? categories[0]?.id ?? "");
    setEditDesc(prod.description ?? "");
    setEditPrice(String(prod.basePrice ?? ""));
    setEditDiscount(prod.discountPrice ? String(prod.discountPrice) : "");
    setEditRating(String(prod.ratingAvg ?? 4.8));
    const mappedVars = (prod.variants ?? []).map((v: any) => {
      const parts = (v.name ?? "Standard").split("/").map((s: string) => s.trim());
      return {
        id: v.id as string,
        color: parts.length >= 2 ? parts[0] : "",
        size: parts.length >= 2 ? parts.slice(1).join(" / ") : v.name ?? "Standard",
        stock: String(v.quantityOnHand ?? 0),
      };
    });
    setEditVariants(
      mappedVars.length > 0
        ? mappedVars
        : [{ color: "", size: "Standard", stock: String(prod.totalStock ?? 0) }]
    );
    const specsObj = prod.specifications ?? {};
    setEditSpecs(
      Object.entries(specsObj).map(([storedKey, value]) => {
        const selectable = storedKey.startsWith(SELECTABLE_SPEC_PREFIX);
        return {
          key: selectable
            ? storedKey.slice(SELECTABLE_SPEC_PREFIX.length)
            : storedKey,
          value: String(value),
          selectable,
        };
      })
    );
    setEditImages(
      (prod.images ?? []).map((img: any) => ({
        url: img.url,
        altText: img.altText ?? "",
      }))
    );
    setNewImageUrl("");
  };

  const handleUploadEditImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploadingEditImage(true);
    try {
      const uploadedUrls = await Promise.all(
        files.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          const res = await fetch("/api/v1/admin/upload", {
            method: "POST",
            body: formData,
          });
          const json = await res.json().catch(() => null);
          return res.ok && json?.data?.url ? (json.data.url as string) : null;
        })
      );
      const validUrls = uploadedUrls.filter((u): u is string => Boolean(u));
      if (validUrls.length > 0) {
        setEditImages((prev) => [
          ...prev,
          ...validUrls.map((url) => ({ url, altText: "" })),
        ]);
        notify(`Uploaded ${validUrls.length} image${validUrls.length > 1 ? "s" : ""}.`);
      } else {
        notify("Failed to upload image(s).");
      }
    } finally {
      setUploadingEditImage(false);
      e.target.value = "";
    }
  };

  const handleSaveProductEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingEdit(true);
    try {
      const specsRecord: Record<string, string> = {};
      for (const row of editSpecs) {
        if (row.key.trim() && row.value.trim()) {
          const key = row.key.trim();
          specsRecord[
            row.selectable ? `${SELECTABLE_SPEC_PREFIX}${key}` : key
          ] = row.value.trim();
        }
      }
      const res = await fetch(`/api/v1/admin/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          categoryId: editCategoryId || undefined,
          description: editDesc.trim() || undefined,
          specifications: specsRecord,
          basePrice: Number(editPrice),
          discountPrice: editDiscount.trim() ? Number(editDiscount) : null,
          ratingAvg: Math.min(5, Math.max(0, Number(editRating) || 0)),
          variants: editVariants.map((v) => ({
            id: v.id,
            color: v.color.trim(),
            size: v.size.trim() || "Standard",
            stock: Math.max(0, Number(v.stock) || 0),
          })),
          images: editImages.map((img, idx) => ({
            url: img.url,
            altText: img.altText.trim() || editName.trim(),
            isPrimary: idx === 0,
          })),
        }),
      });
      if (res.ok) {
        notify("Product updated.");
        setEditingProduct(null);
        loadAll();
      } else {
        const json = await res.json().catch(() => null);
        notify(json?.error?.message ?? "Failed to update product.");
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleStockUpdate = async (productId: string, variantId: string, qty: number) => {
    const res = await fetch(`/api/v1/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId, stockQuantity: qty }),
    });
    if (res.ok) {
      notify("Inventory updated.");
      loadAll();
    }
  };

  const handleToggleProductFeatured = async (id: string, isFeatured: boolean) => {
    const res = await fetch(`/api/v1/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured }),
    });
    if (res.ok) {
      notify("Product featured status updated.");
      loadAll();
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const sigRes = await fetch("/api/v1/admin/upload-signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "shopify/products" }),
      });
      const sigJson = await sigRes.json().catch(() => null);
      if (!sigRes.ok) {
        notify(sigJson?.error?.message ?? "Cloudinary credentials not configured.");
        return;
      }

      const { cloudName, apiKey, timestamp, folder, signature } = sigJson.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("folder", folder);
      formData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const uploadJson = await uploadRes.json();
      if (uploadRes.ok && uploadJson.secure_url) {
        setProdImage(uploadJson.secure_url);
        notify("Image uploaded to Cloudinary.");
      } else {
        notify("Cloudinary upload failed.");
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName,
        parentId: catParentId || undefined,
      }),
    });
    if (res.ok) {
      setCatName("");
      setCatParentId("");
      notify("Category added.");
      loadAll();
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    status: string,
    trackingNumber?: string,
    carrierName?: string
  ) => {
    const res = await fetch(`/api/v1/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingNumber, carrierName }),
    });
    if (res.ok) {
      notify(`Order updated to ${status}.`);
      loadAll();
    }
  };

  const handleToggleCustomer = async (userId: string, isActive: boolean) => {
    const res = await fetch("/api/v1/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isActive }),
    });
    if (res.ok) {
      notify("Customer account status updated.");
      loadAll();
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: couponCode,
        discountType: couponType,
        discountValue: Number(couponVal),
        minOrderAmount: couponMin ? Number(couponMin) : 0,
        expiresAt: couponExpiry || undefined,
      }),
    });
    if (res.ok) {
      setCouponCode("");
      notify("Coupon created.");
      loadAll();
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    const res = await fetch(`/api/v1/admin/coupons?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Coupon removed.");
      loadAll();
    }
  };

  const handleToggleReview = async (id: string, isApproved: boolean) => {
    const res = await fetch("/api/v1/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isApproved }),
    });
    if (res.ok) {
      notify("Review visibility updated.");
      loadAll();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/v1/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        announcementText,
        defaultShippingFee: Number(defaultShippingFee),
        freeShippingThreshold: Number(freeThreshold),
        enabledPaymentMethods: paymentMethods,
      }),
    });
    if (res.ok) notify("Store settings saved.");
  };

  const maxRevenue = Math.max(
    1,
    ...(overview?.salesSeries.map((s) => s.revenue) ?? [1])
  );

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/v1/admin/categories/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Category deleted.");
      loadAll();
    } else {
      notify("Cannot delete category with linked products.");
    }
  };

  const [editingCategory, setEditingCategory] = useState<any | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [editCatParentId, setEditCatParentId] = useState("");

  const openEditCategory = (cat: any) => {
    setEditingCategory(cat);
    setEditCatName(cat.name ?? "");
    setEditCatParentId(cat.parentId ?? "");
  };

  const handleSaveCategoryEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editCatName.trim()) return;
    const res = await fetch(`/api/v1/admin/categories/${editingCategory.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editCatName.trim(),
        parentId: editCatParentId || null,
      }),
    });
    if (res.ok) {
      notify("Category updated.");
      setEditingCategory(null);
      loadAll();
    } else {
      notify("Failed to update category.");
    }
  };

  const router = useRouter();
  const handleAdminLogout = async () => {
    await fetch("/api/v1/auth/logout", { method: "POST" }).catch(() => null);
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Operations &amp; Analytics
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Store Administration
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {toast && (
            <div
              role="status"
              className="inline-flex items-center gap-2 rounded-md border border-[#15803d]/30 bg-card px-4 py-2 text-xs font-semibold text-[#15803d]"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {toast}
            </div>
          )}
          <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs">
            <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="font-semibold text-foreground">Admin</span>
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold uppercase text-primary">
              Verified
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAdminLogout}
            className="gap-1.5 text-xs"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Logout
          </Button>
        </div>
      </div>

      {loading && !overview ? (
        <p className="text-sm text-muted-foreground">Loading store metrics...</p>
      ) : (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="flex h-auto flex-wrap gap-1">
            <TabsTrigger value="overview" className="gap-1.5">
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-1.5">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              Products &amp; Stock
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-1.5">
              <FolderTree className="h-3.5 w-3.5" aria-hidden="true" />
              Categories
            </TabsTrigger>
            <TabsTrigger value="orders" className="gap-1.5">
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="customers" className="gap-1.5">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Customers
            </TabsTrigger>
            <TabsTrigger value="coupons" className="gap-1.5">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Coupons
            </TabsTrigger>
            <TabsTrigger value="reviews" className="gap-1.5">
              <Star className="h-3.5 w-3.5" aria-hidden="true" />
              Reviews
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-1.5">
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* 1. Overview & Sales Analytics */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                {
                  label: "Total Sales",
                  val: formatNPR(overview?.kpis.totalSales ?? 0),
                },
                { label: "Total Orders", val: String(overview?.kpis.totalOrders ?? 0) },
                { label: "Pending Orders", val: String(overview?.kpis.pendingOrders ?? 0) },
                { label: "Completed Orders", val: String(overview?.kpis.completedOrders ?? 0) },
                { label: "Customers", val: String(overview?.kpis.totalCustomers ?? 0) },
                { label: "Active Products", val: String(overview?.kpis.totalProducts ?? 0) },
              ].map((kpi) => (
                <Card key={kpi.label}>
                  <CardHeader className="p-4 pb-1">
                    <CardTitle className="font-sans text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {kpi.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-1">
                    <p className="text-2xl font-bold text-foreground tabular-nums">
                      {kpi.val}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle className="font-display text-2xl">
                    7-Day Revenue Analytics (NPR)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex h-48 items-end gap-2 pt-4">
                    {(overview?.salesSeries ?? []).map((pt) => {
                      const heightPct = Math.max(
                        6,
                        Math.round((pt.revenue / maxRevenue) * 100)
                      );
                      return (
                        <div
                          key={pt.date}
                          className="flex flex-1 flex-col items-center gap-2"
                        >
                          <div
                            title={`${pt.date}: ${formatNPR(pt.revenue)} (${pt.orders} orders)`}
                            style={{ height: `${heightPct}%` }}
                            className="w-full rounded-t-sm bg-primary transition-all hover:bg-accent"
                          />
                          <span className="text-[10px] text-muted-foreground tabular-nums">
                            {pt.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle className="font-display text-2xl">
                    Recent Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order #</TableHead>
                        <TableHead>Payment</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(overview?.recentOrders ?? []).map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium">
                            {order.orderNumber}
                          </TableCell>
                          <TableCell>{order.paymentMethod}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {order.status.replaceAll("_", " ")}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold tabular-nums">
                            {formatNPR(order.grandTotal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 2. Products & Inventory */}
          <TabsContent value="products" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateProduct}
              className="space-y-4 rounded-lg border border-border bg-card p-6 lg:col-span-4"
            >
              <h2 className="font-display text-2xl font-semibold">Add Product</h2>
              <div className="space-y-1.5">
                <Label htmlFor="p-name">Product Name</Label>
                <Input
                  id="p-name"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="p-sku">SKU</Label>
                  <Input
                    id="p-sku"
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-stock">Stock Qty</Label>
                  <Input
                    id="p-stock"
                    type="number"
                    min={0}
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="p-price">Price (NPR)</Label>
                  <Input
                    id="p-price"
                    type="number"
                    min={1}
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="p-disc">Discount (NPR)</Label>
                  <Input
                    id="p-disc"
                    type="number"
                    min={1}
                    value={prodDiscount}
                    onChange={(e) => setProdDiscount(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-cat">Category</Label>
                <Select
                  id="p-cat"
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-img">Image URL (Cloudinary / Local)</Label>
                <Input
                  id="p-img"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  required
                />
                <div className="pt-1">
                  <label
                    htmlFor="p-img-file"
                    className="inline-flex cursor-pointer items-center rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                  >
                    {uploadingImage ? "Uploading..." : "Upload via Cloudinary"}
                  </label>
                  <input
                    id="p-img-file"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-sdesc">Short Description</Label>
                <Input
                  id="p-sdesc"
                  value={prodShortDesc}
                  onChange={(e) => setProdShortDesc(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="p-desc">Full Description</Label>
                <Textarea
                  id="p-desc"
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Create Product
              </Button>
            </form>

            <Card className="lg:col-span-8">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <CardTitle className="font-display text-2xl">
                  Catalog &amp; Inventory ({filteredAdminProducts.length}
                  {normalizedProductSearch ? ` of ${products.length}` : ""})
                </CardTitle>
                <Input
                  type="search"
                  value={productSearch}
                  onChange={(event) => setProductSearch(event.target.value)}
                  placeholder="Search products, SKU, or category..."
                  aria-label="Search products by name, SKU, or category"
                  className="w-full sm:max-w-xs"
                />
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAdminProducts.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="py-8 text-center text-muted-foreground"
                        >
                          {normalizedProductSearch
                            ? `No products match "${productSearch.trim()}".`
                            : "No products yet."}
                        </TableCell>
                      </TableRow>
                    ) : (
                    filteredAdminProducts.map((prod) => {
                      const firstVar = prod.variants[0];
                      return (
                        <TableRow key={prod.id}>
                          <TableCell>
                            <div className="font-medium text-foreground">
                              {prod.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {prod.sku}
                            </div>
                          </TableCell>
                          <TableCell>{prod.categoryName}</TableCell>
                          <TableCell className="tabular-nums">
                            {formatNPR(prod.discountPrice ?? prod.basePrice)}
                          </TableCell>
                          <TableCell>
                            {firstVar ? (
                              <div className="flex items-center gap-2">
                                <span className="font-semibold tabular-nums">
                                  {prod.totalStock}
                                </span>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleStockUpdate(
                                      prod.id,
                                      firstVar.id,
                                      firstVar.quantityOnHand + 5
                                    )
                                  }
                                >
                                  +5
                                </Button>
                              </div>
                            ) : (
                              prod.totalStock
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => openEditProduct(prod)}
                              >
                                <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                Edit
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={prod.isFeatured ? "accent" : "outline"}
                                onClick={() =>
                                  handleToggleProductFeatured(
                                    prod.id,
                                    !prod.isFeatured
                                  )
                                }
                              >
                                {prod.isFeatured ? "Featured" : "Feature"}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteProduct(prod.id)}
                                aria-label={`Delete ${prod.name}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 3. Categories */}
          <TabsContent value="categories" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-4">
              <div className="space-y-3 rounded-lg border border-border bg-card p-6">
                <h2 className="font-display text-lg font-semibold">
                  Import Industry Preset
                </h2>
                <p className="text-xs text-muted-foreground">
                  Load starter categories for your business type without overwriting existing ones.
                </p>
                <Select
                  value={selectedPreset}
                  onChange={(e) => setSelectedPreset(e.target.value)}
                >
                  {INDUSTRY_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.name} ({p.categories.length} categories)
                    </option>
                  ))}
                </Select>
                <Button
                  type="button"
                  variant="accent"
                  disabled={importingPreset}
                  onClick={handleImportPreset}
                  className="w-full"
                >
                  {importingPreset ? "Importing..." : "Import Preset Categories"}
                </Button>
              </div>

              <form
                onSubmit={handleCreateCategory}
                className="space-y-4 rounded-lg border border-border bg-card p-6"
              >
              <h2 className="font-display text-2xl font-semibold">Add Category</h2>
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Category Name</Label>
                <Input
                  id="cat-name"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-parent">Parent Category (Optional)</Label>
                <Select
                  id="cat-parent"
                  value={catParentId}
                  onChange={(e) => setCatParentId(e.target.value)}
                >
                  <option value="">None (Top-Level Category)</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Button type="submit">Create Category</Button>
            </form>
            </div>
            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle className="font-display text-2xl">
                  Categories ({categories.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead className="text-right">Products</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((cat) => (
                      <TableRow key={cat.id}>
                        <TableCell className="font-medium">{cat.name}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {cat.slug}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {cat._count?.products ?? 0}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEditCategory(cat)}
                            >
                              <Pencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteCategory(cat.id)}
                              aria-label={`Delete ${cat.name}`}
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 4. Orders */}
          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-2xl">
                  Order Management ({orders.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Lifecycle Status</TableHead>
                      <TableHead>Tracking &amp; Carrier</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => {
                      const draft = trackingDrafts[order.id] ?? {
                        carrierName: order.carrierName ?? "",
                        trackingNumber: order.trackingNumber ?? "",
                      };
                      return (
                        <TableRow key={order.id}>
                          <TableCell className="font-semibold">
                            {order.orderNumber}
                          </TableCell>
                          <TableCell>
                            <div>{order.customerName}</div>
                            <div className="text-xs text-muted-foreground">
                              {order.customerEmail}
                            </div>
                          </TableCell>
                          <TableCell>
                            {order.paymentMethod} ({order.paymentStatus})
                          </TableCell>
                          <TableCell className="font-semibold tabular-nums">
                            {formatNPR(order.grandTotal)}
                          </TableCell>
                          <TableCell className="min-w-48">
                            <Select
                              aria-label={`Update status for ${order.orderNumber}`}
                              value={order.status}
                              onChange={(e) =>
                                handleUpdateOrder(order.id, e.target.value)
                              }
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st.replaceAll("_", " ")}
                                </option>
                              ))}
                            </Select>
                          </TableCell>
                          <TableCell className="min-w-60">
                            <div className="flex items-center gap-1.5">
                              <Input
                                aria-label={`Carrier for ${order.orderNumber}`}
                                placeholder="Carrier"
                                value={draft.carrierName}
                                onChange={(e) =>
                                  setTrackingDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: {
                                      ...draft,
                                      carrierName: e.target.value,
                                    },
                                  }))
                                }
                                className="h-8 text-xs"
                              />
                              <Input
                                aria-label={`Tracking number for ${order.orderNumber}`}
                                placeholder="Tracking #"
                                value={draft.trackingNumber}
                                onChange={(e) =>
                                  setTrackingDrafts((prev) => ({
                                    ...prev,
                                    [order.id]: {
                                      ...draft,
                                      trackingNumber: e.target.value,
                                    },
                                  }))
                                }
                                className="h-8 text-xs"
                              />
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  handleUpdateOrder(
                                    order.id,
                                    order.status,
                                    draft.trackingNumber,
                                    draft.carrierName
                                  )
                                }
                              >
                                Save
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {formatDateTime(order.createdAt)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 5. Customers */}
          <TabsContent value="customers">
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-2xl">
                  Customer Accounts ({customers.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email / Phone</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.map((cust) => (
                      <TableRow key={cust.id}>
                        <TableCell className="font-medium">{cust.name}</TableCell>
                        <TableCell>
                          <div>{cust.email}</div>
                          <div className="text-xs text-muted-foreground">
                            {cust.phone ?? "-"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{cust.role}</Badge>
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {cust.orderCount}
                        </TableCell>
                        <TableCell>
                          <Badge variant={cust.isActive ? "success" : "destructive"}>
                            {cust.isActive ? "Active" : "Suspended"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleToggleCustomer(cust.id, !cust.isActive)
                            }
                          >
                            {cust.isActive ? "Suspend" : "Activate"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 6. Coupons */}
          <TabsContent value="coupons" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateCoupon}
              className="space-y-4 rounded-lg border border-border bg-card p-6 lg:col-span-4"
            >
              <h2 className="font-display text-2xl font-semibold">Create Coupon</h2>
              <div className="space-y-1.5">
                <Label htmlFor="c-code">Coupon Code</Label>
                <Input
                  id="c-code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="DASHAIN15"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-type">Type</Label>
                  <Select
                    id="c-type"
                    value={couponType}
                    onChange={(e) =>
                      setCouponType(e.target.value as "PERCENTAGE" | "FIXED")
                    }
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed (NPR)</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-val">Value</Label>
                  <Input
                    id="c-val"
                    type="number"
                    min={1}
                    value={couponVal}
                    onChange={(e) => setCouponVal(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="c-min">Min Order (NPR)</Label>
                  <Input
                    id="c-min"
                    type="number"
                    min={0}
                    value={couponMin}
                    onChange={(e) => setCouponMin(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="c-exp">Expires On</Label>
                  <Input
                    id="c-exp"
                    type="date"
                    value={couponExpiry}
                    onChange={(e) => setCouponExpiry(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Create Coupon
              </Button>
            </form>

            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle className="font-display text-2xl">
                  Active Coupons ({coupons.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Min Order</TableHead>
                      <TableHead>Used</TableHead>
                      <TableHead className="text-right">Delete</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coupons.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-semibold">{c.code}</TableCell>
                        <TableCell>
                          {c.discountType === "PERCENTAGE"
                            ? `${c.discountValue}%`
                            : formatNPR(c.discountValue)}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {c.minOrderAmount ? formatNPR(c.minOrderAmount) : "None"}
                        </TableCell>
                        <TableCell className="tabular-nums">{c.usedCount}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteCoupon(c.id)}
                            aria-label={`Delete coupon ${c.code}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 7. Reviews */}
          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-2xl">
                  Customer Reviews ({reviews.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Review</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((rev) => (
                      <TableRow key={rev.id}>
                        <TableCell className="font-medium">
                          {rev.product.name}
                        </TableCell>
                        <TableCell>{rev.user.name}</TableCell>
                        <TableCell>{rev.rating} / 5</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {rev.title}
                        </TableCell>
                        <TableCell>
                          <Badge variant={rev.isApproved ? "success" : "secondary"}>
                            {rev.isApproved ? "Visible" : "Hidden"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleToggleReview(rev.id, !rev.isApproved)
                            }
                          >
                            {rev.isApproved ? "Hide" : "Approve"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 8. Settings */}
          <TabsContent value="settings">
            <form
              onSubmit={handleSaveSettings}
              className="max-w-2xl space-y-5 rounded-lg border border-border bg-card p-6"
            >
              <h2 className="font-display text-2xl font-semibold">
                Storefront, Shipping &amp; Payment Settings
              </h2>

              <div className="space-y-1.5">
                <Label htmlFor="set-announce">Announcement Bar Text</Label>
                <Input
                  id="set-announce"
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="set-ship">Default Shipping Fee (NPR)</Label>
                  <Input
                    id="set-ship"
                    type="number"
                    value={defaultShippingFee}
                    onChange={(e) => setDefaultShippingFee(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="set-free">Free Shipping Threshold (NPR)</Label>
                  <Input
                    id="set-free"
                    type="number"
                    value={freeThreshold}
                    onChange={(e) => setFreeThreshold(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Enabled Payment Methods</Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {(["ESEWA", "KHALTI", "FONEPAY", "COD"] as const).map((pm) => (
                    <label
                      key={pm}
                      className="flex items-center gap-2 rounded-md border border-border p-3 text-xs font-semibold"
                    >
                      <input
                        type="checkbox"
                        checked={paymentMethods[pm]}
                        onChange={(e) =>
                          setPaymentMethods((prev) => ({
                            ...prev,
                            [pm]: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-primary"
                      />
                      {pm}
                    </label>
                  ))}
                </div>
              </div>

              <Button type="submit">Save Store Settings</Button>
            </form>
          </TabsContent>
        </Tabs>
      )}

      {/* Edit Category Modal */}
      {editingCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Category"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-xl font-semibold text-foreground">
                Edit Category
              </h2>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                aria-label="Close edit category modal"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSaveCategoryEdit} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-cat-name">Category Name</Label>
                <Input
                  id="edit-cat-name"
                  value={editCatName}
                  onChange={(e) => setEditCatName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-cat-parent">Parent Category</Label>
                <Select
                  id="edit-cat-parent"
                  value={editCatParentId}
                  onChange={(e) => setEditCatParentId(e.target.value)}
                >
                  <option value="">None (Top-Level Category)</option>
                  {categories
                    .filter((c) => c.id !== editingCategory.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </Select>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingCategory(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="accent">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Product"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-display text-xl font-semibold text-foreground">
                Edit Product
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Close edit modal"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-name">Product Name</Label>
                  <Input
                    id="edit-prod-name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-category">Category</Label>
                  <Select
                    id="edit-prod-category"
                    value={editCategoryId}
                    onChange={(e) => setEditCategoryId(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-price">Price (NPR)</Label>
                  <Input
                    id="edit-prod-price"
                    type="number"
                    min="1"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-discount">Discount (NPR)</Label>
                  <Input
                    id="edit-prod-discount"
                    type="number"
                    min="1"
                    placeholder="Optional"
                    value={editDiscount}
                    onChange={(e) => setEditDiscount(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-rating">Rating (0 - 5)</Label>
                  <Input
                    id="edit-prod-rating"
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={editRating}
                    onChange={(e) => setEditRating(e.target.value)}
                  />
                </div>
              </div>

              {/* Dynamic Variants (Color, Size, Stock) */}
              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <Label>Variants (Color, Size &amp; Stock)</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setEditVariants((prev) => [
                        ...prev,
                        { color: "", size: "Standard", stock: "10" },
                      ])
                    }
                    className="h-7 px-2 text-xs"
                  >
                    <Plus className="mr-1 h-3 w-3" aria-hidden="true" />
                    Add Variant
                  </Button>
                </div>
                <div className="space-y-2">
                  {editVariants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-12 items-center gap-2">
                      <Input
                        placeholder="Color (e.g. Black)"
                        value={v.color}
                        onChange={(e) =>
                          setEditVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, color: e.target.value } : item
                            )
                          )
                        }
                        className="col-span-4 h-8 text-xs"
                      />
                      <Input
                        placeholder="Size (e.g. M, L)"
                        value={v.size}
                        onChange={(e) =>
                          setEditVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, size: e.target.value } : item
                            )
                          )
                        }
                        className="col-span-4 h-8 text-xs"
                      />
                      <Input
                        type="number"
                        min="0"
                        placeholder="Stock"
                        value={v.stock}
                        onChange={(e) =>
                          setEditVariants((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, stock: e.target.value } : item
                            )
                          )
                        }
                        className="col-span-3 h-8 text-xs"
                      />
                      <button
                        type="button"
                        disabled={editVariants.length <= 1}
                        onClick={() =>
                          setEditVariants((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        aria-label="Remove variant"
                        className="col-span-1 flex justify-center rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="edit-prod-desc">Description</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={insertDescriptionBullet}
                    className="h-7 px-2 text-xs"
                  >
                    <Plus className="mr-1 h-3 w-3" aria-hidden="true" />
                    Add bullet
                  </Button>
                </div>
                <textarea
                  id="edit-prod-desc"
                  ref={descriptionTextareaRef}
                  rows={3}
                  placeholder="Enter product description. Use Add bullet for feature lists."
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Dynamic Product Specifications */}
              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <Label>Product Specifications</Label>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setEditSpecs((prev) => [
                        ...prev,
                        { key: "", value: "", selectable: false },
                      ])
                    }
                    className="h-7 px-2 text-xs"
                  >
                    <Plus className="mr-1 h-3 w-3" aria-hidden="true" />
                    Add Spec
                  </Button>
                </div>
                {editSpecs.length > 0 && (
                  <div className="space-y-2">
                    {editSpecs.map((spec, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Input
                            placeholder="e.g. Storage Capacity"
                            value={spec.key}
                            onChange={(e) =>
                              setEditSpecs((prev) =>
                                prev.map((s, i) =>
                                  i === idx ? { ...s, key: e.target.value } : s
                                )
                              )
                            }
                            className="h-8 text-xs"
                          />
                          <Input
                            placeholder="e.g. 256GB, 512GB, 1TB"
                            value={spec.value}
                            onChange={(e) =>
                              setEditSpecs((prev) =>
                                prev.map((s, i) =>
                                  i === idx
                                    ? { ...s, value: e.target.value }
                                    : s
                                )
                              )
                            }
                            className="h-8 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditSpecs((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove specification"
                            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input
                            type="checkbox"
                            checked={spec.selectable}
                            onChange={(e) =>
                              setEditSpecs((prev) =>
                                prev.map((s, i) =>
                                  i === idx
                                    ? { ...s, selectable: e.target.checked }
                                    : s
                                )
                              )
                            }
                            className="h-3.5 w-3.5 rounded border-border accent-primary"
                          />
                          Show as selectable product option
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Images Manager */}
              <div className="space-y-2 border-t border-border pt-3">
                <Label>Product Images (first image is primary)</Label>
                {editImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {editImages.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className="flex flex-col gap-1 rounded-md border border-border bg-white p-1"
                      >
                        <div className="group relative aspect-square overflow-hidden rounded bg-muted">
                          <img
                            src={img.url}
                            alt={img.altText || `Product ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditImages((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove image"
                            className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-white shadow-xs"
                          >
                            <X className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                        <Input
                          type="text"
                          placeholder="Color (e.g. Red)"
                          value={img.altText}
                          onChange={(e) =>
                            setEditImages((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, altText: e.target.value } : item
                              )
                            )
                          }
                          className="h-7 px-1.5 text-[11px]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    {uploadingEditImage ? "Uploading..." : "Upload Images"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadEditImage}
                      disabled={uploadingEditImage}
                      className="hidden"
                    />
                  </label>
                  <div className="flex flex-1 gap-1.5">
                    <Input
                      type="text"
                      placeholder="/images/my-product.jpg or https://..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (newImageUrl.trim()) {
                          setEditImages((prev) => [
                            ...prev,
                            { url: newImageUrl.trim(), altText: "" },
                          ]);
                          setNewImageUrl("");
                        }
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="accent" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
