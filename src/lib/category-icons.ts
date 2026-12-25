import {
  Apple,
  Camera,
  Coffee,
  Croissant,
  Gem,
  Headphones,
  Home,
  Laptop,
  Package,
  Shirt,
  ShoppingBag,
  Smartphone,
  Smile,
  Tag,
  Utensils,
  type LucideIcon,
} from "lucide-react";

export function getCategoryIcon(name: string): LucideIcon {
  const normalizedName = name.toLowerCase();
  if (normalizedName.includes("phone") || normalizedName.includes("mobile")) {
    return Smartphone;
  }
  if (
    normalizedName.includes("laptop") ||
    normalizedName.includes("computer")
  ) {
    return Laptop;
  }
  if (
    normalizedName.includes("audio") ||
    normalizedName.includes("headphone")
  ) {
    return Headphones;
  }
  if (
    normalizedName.includes("camera") ||
    normalizedName.includes("smart home")
  ) {
    return Camera;
  }
  if (
    normalizedName.includes("fruit") ||
    normalizedName.includes("vegetable")
  ) {
    return Apple;
  }
  if (
    normalizedName.includes("grain") ||
    normalizedName.includes("cooking") ||
    normalizedName.includes("kitchen")
  ) {
    return Utensils;
  }
  if (
    normalizedName.includes("snack") ||
    normalizedName.includes("beverage")
  ) {
    return Coffee;
  }
  if (
    normalizedName.includes("dairy") ||
    normalizedName.includes("bakery")
  ) {
    return Croissant;
  }
  if (
    normalizedName.includes("bag") ||
    normalizedName.includes("leather") ||
    normalizedName.includes("carry")
  ) {
    return ShoppingBag;
  }
  if (
    normalizedName.includes("jewel") ||
    normalizedName.includes("watch")
  ) {
    return Gem;
  }
  if (
    normalizedName.includes("kid") ||
    normalizedName.includes("baby")
  ) {
    return Smile;
  }
  if (
    normalizedName.includes("men") ||
    normalizedName.includes("women") ||
    normalizedName.includes("cloth") ||
    normalizedName.includes("fashion") ||
    normalizedName.includes("shoe")
  ) {
    return Shirt;
  }
  if (
    normalizedName.includes("home") ||
    normalizedName.includes("living") ||
    normalizedName.includes("furniture")
  ) {
    return Home;
  }
  if (normalizedName.includes("uncategorized")) {
    return Package;
  }
  return Tag;
}
