"use client";

import Link from "next/link";
import { Truck } from "lucide-react";
import { useStore } from "@/components/providers/app-providers";
import { getDictionary } from "@/lib/i18n";

export function AnnouncementBar() {
  const { locale } = useStore();
  const dict = getDictionary(locale);

  return (
    <div className="wp-announcement-bar bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
        <p className="flex items-center gap-2 font-medium tracking-wide">
          <Truck className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
          <span>{dict.announcementDefault}</span>
        </p>
        <div className="hidden items-center gap-4 text-[11px] uppercase tracking-widest text-white/80 md:flex">
          <Link href="/shipping-policy" className="hover:text-white transition-colors">
            Shipping
          </Link>
          <span aria-hidden="true">·</span>
          <Link href="/account" className="hover:text-white transition-colors">
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
