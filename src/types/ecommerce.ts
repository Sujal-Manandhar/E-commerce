export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_VERIFICATION"
  | "ORDER_CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED_OR_REFUNDED";

export type PaymentMethod = "ESEWA" | "KHALTI" | "FONEPAY" | "COD";

export type PaymentStatus =
  | "INITIATED"
  | "PENDING_VERIFICATION"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type UserRole = "CUSTOMER" | "ADMIN" | "STAFF";

export interface CategoryDTO {
  id: string;
  name: string;
  nameNe?: string | null;
  slug: string;
  parentId?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  productCount?: number;
}

export interface ProductImageDTO {
  id: string;
  url: string;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariantDTO {
  id: string;
  sku: string;
  name: string;
  size?: string | null;
  color?: string | null;
  priceOverride?: number | null;
  stockAvailable: number;
  isActive: boolean;
}

export interface ProductReviewDTO {
  id: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductOptionGroupDTO {
  name: string;
  values: string[];
}

export interface ProductDTO {
  id: string;
  name: string;
  nameNe?: string | null;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  specifications: Record<string, string>;
  optionGroups?: ProductOptionGroupDTO[];
  basePrice: number;
  discountPrice?: number | null;
  category: CategoryDTO;
  images: ProductImageDTO[];
  variants: ProductVariantDTO[];
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  ratingAvg: number;
  reviewCount: number;
  totalStock: number;
  reviews?: ProductReviewDTO[];
}

export interface CartItemDTO {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  sku: string;
  imageUrl: string;
  unitPrice: number;
  regularPrice: number;
  quantity: number;
  maxStock: number;
}

export interface CartStateDTO {
  items: CartItemDTO[];
  couponCode?: string | null;
  discountAmount: number;
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
}

export interface AddressDTO {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  municipality: string;
  wardNumber: string;
  streetAddress: string;
  landmark?: string | null;
  isDefault: boolean;
}

export interface OrderTimelineStep {
  status: OrderStatus;
  note: string;
  createdAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  grandTotal: number;
  currency: "NPR";
  createdAt: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    email: string;
    province: string;
    district: string;
    municipality: string;
    wardNumber: string;
    streetAddress: string;
  };
  trackingNumber?: string | null;
  carrierName?: string | null;
  items: {
    id: string;
    productName: string;
    variantName: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    imageUrl: string;
  }[];
  timeline: OrderTimelineStep[];
}
