export type SupportedLocale = "en" | "ne";

export function formatNPR(
  amount: number | string,
  locale: SupportedLocale = "en"
): string {
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  const safe = Number.isFinite(numeric) ? numeric : 0;

  if (locale === "ne") {
    return `रू ${new Intl.NumberFormat("ne-NP", {
      maximumFractionDigits: 0,
    }).format(safe)}`;
  }

  return `Rs. ${new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe)}`;
}

export function calculateDiscountPercent(
  regularPrice: number,
  discountPrice?: number | null
): number {
  if (!discountPrice || discountPrice >= regularPrice || regularPrice <= 0) {
    return 0;
  }
  return Math.round(((regularPrice - discountPrice) / regularPrice) * 100);
}

export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
