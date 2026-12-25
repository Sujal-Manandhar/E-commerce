export function getCatalogImageFallback(categoryName: string): string {
  const name = categoryName.toLowerCase();
  if (
    name.includes("phone") ||
    name.includes("mobile") ||
    name.includes("tech") ||
    name.includes("laptop")
  ) {
    return "/images/prod-dock.svg";
  }
  if (name.includes("audio") || name.includes("headphone")) {
    return "/images/prod-headphones.jpg";
  }
  if (
    name.includes("bag") ||
    name.includes("leather") ||
    name.includes("carry")
  ) {
    return "/images/prod-duffel.jpg";
  }
  if (name.includes("lamp") || name.includes("light") || name.includes("decor")) {
    return "/images/prod-lamp.jpg";
  }
  if (
    name.includes("home") ||
    name.includes("kitchen") ||
    name.includes("ceramic")
  ) {
    return "/images/prod-ceramic.jpg";
  }
  return "/images/cat-apparel.svg";
}
