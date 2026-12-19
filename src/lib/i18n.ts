import type { SupportedLocale } from "./formatters";

export const DICTIONARY: Record<
  SupportedLocale,
  {
    announcementDefault: string;
    navShop: string;
    navCategories: string;
    navNewArrivals: string;
    navAbout: string;
    navContact: string;
    searchPlaceholder: string;
    cartLabel: string;
    accountLabel: string;
    addToCart: string;
    buyNow: string;
    outOfStock: string;
    inStock: string;
    featuredTitle: string;
    bestSellersTitle: string;
    newArrivalsTitle: string;
    continueShopping: string;
    proceedToCheckout: string;
    subtotal: string;
    shipping: string;
    discount: string;
    total: string;
    freeShippingNote: string;
  }
> = {
  en: {
    announcementDefault:
      "Free delivery across Nepal on orders above Rs. 5,000 · eSewa, Khalti, Fonepay & COD accepted",
    navShop: "Shop",
    navCategories: "Categories",
    navNewArrivals: "New Arrivals",
    navAbout: "About",
    navContact: "Contact",
    searchPlaceholder: "Search curated essentials...",
    cartLabel: "Shopping Cart",
    accountLabel: "Account",
    addToCart: "Add to Cart",
    buyNow: "Buy Now",
    outOfStock: "Out of Stock",
    inStock: "In Stock",
    featuredTitle: "Featured Collection",
    bestSellersTitle: "Best Sellers",
    newArrivalsTitle: "New Arrivals",
    continueShopping: "Continue Shopping",
    proceedToCheckout: "Proceed to Checkout",
    subtotal: "Subtotal",
    shipping: "Shipping",
    discount: "Discount",
    total: "Total Payable",
    freeShippingNote: "Free shipping unlocked for orders over Rs. 5,000",
  },
  ne: {
    announcementDefault:
      "रु. ५,००० माथिका अर्डरमा नेपालभर निःशुल्क डेलिभरी · eSewa, Khalti, Fonepay र COD उपलब्ध",
    navShop: "पसल",
    navCategories: "श्रेणीहरू",
    navNewArrivals: "नयाँ संग्रह",
    navAbout: "हाम्रो बारेमा",
    navContact: "सम्पर्क",
    searchPlaceholder: "सामग्री खोज्नुहोस्...",
    cartLabel: "किनमेल कार्ट",
    accountLabel: "खाता",
    addToCart: "कार्टमा थप्नुहोस्",
    buyNow: "अहिले किन्नुहोस्",
    outOfStock: "स्टक समाप्त",
    inStock: "स्टकमा उपलब्ध",
    featuredTitle: "विशेष संग्रह",
    bestSellersTitle: "सर्वाधिक बिक्री",
    newArrivalsTitle: "नयाँ आगमन",
    continueShopping: "किनमेल जारी राख्नुहोस्",
    proceedToCheckout: "चेकआउटमा जानुहोस्",
    subtotal: "उप-जम्मा",
    shipping: "डेलिभरी शुल्क",
    discount: "छुट",
    total: "जम्मा भुक्तानी",
    freeShippingNote: "रु. ५,००० माथिको अर्डरमा निःशुल्क डेलिभरी",
  },
};

export function getDictionary(locale: SupportedLocale = "en") {
  return DICTIONARY[locale] ?? DICTIONARY.en;
}
