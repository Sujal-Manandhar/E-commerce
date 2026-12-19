import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="wp-site-footer border-t border-border bg-primary text-primary-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold tracking-tight">
                shopify
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D97706]">
                Nepal
              </span>
            </div>
            <p className="text-sm leading-relaxed text-white/75">
              Your trusted online marketplace for electronics, fashion, homeware,
              and everyday essentials—delivered across all 7 provinces of Nepal in NPR.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {["eSewa", "Khalti", "Fonepay", "Cash on Delivery"].map((method) => (
                <span
                  key={method}
                  className="rounded-sm border border-white/20 px-2.5 py-1 text-[11px] font-medium tracking-wide text-white/90"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white/60">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=cashmere-apparel"
                  className="hover:text-white transition-colors"
                >
                  Cashmere &amp; Apparel
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=leather-carry"
                  className="hover:text-white transition-colors"
                >
                  Leather &amp; Carry
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=home-living"
                  className="hover:text-white transition-colors"
                >
                  Home &amp; Living
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=everyday-tech"
                  className="hover:text-white transition-colors"
                >
                  Everyday Tech
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Info */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white/60">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-white transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-white transition-colors">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white/60">
              Contact Kathmandu Studio
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <span>Jhamsikhel, Lalitpur Ward 3, Bagmati Province, Nepal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <a href="tel:+977015524000" className="hover:text-white">
                  +977-01-5524000
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <a href="mailto:support@shopify.com.np" className="hover:text-white">
                  support@shopify.com.np
                </a>
              </li>
              <li className="pt-2">
                <Link
                  href="/admin"
                  className="text-xs font-medium uppercase tracking-wider text-white/60 hover:text-white"
                >
                  Merchant Admin Portal →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} shopify Nepal Pvt. Ltd. All rights reserved.</p>
          <p>Prices displayed in Nepalese Rupees (NPR) · Built for Web, iOS &amp; Android</p>
        </div>
      </div>
    </footer>
  );
}
