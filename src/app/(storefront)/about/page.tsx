import type { Metadata } from "next";
import Link from "next/link";
import { Award, Compass, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about shopify Nepal—combining Himalayan artisanal craftsmanship with modern commercial engineering.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Our Story
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-foreground sm:text-5xl">
          Built for Everyday Shopping Across Nepal.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Founded in Lalitpur, shopify partners directly with Himalayan cashmere
          looms, Bhaktapur ceramic studios, and precision accessory makers to
          deliver honest materials without traditional retail markups.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-6">
          <Award className="h-6 w-6 text-accent" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-foreground">
            Direct Artisan Sourcing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Every cashmere wrap, ceramic vessel, and brass lamp is traceable to
            verified workshops across the Kathmandu Valley.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <Compass className="h-6 w-6 text-accent" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-foreground">
            All 7 Provinces
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Transparent shipping rates calculated by province—from same-day
            Kathmandu Valley couriers to express air &amp; surface routes nationwide.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-6">
          <ShieldCheck className="h-6 w-6 text-accent" aria-hidden="true" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-foreground">
            Trusted Payments
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Native NPR checkout with server-verified eSewa, Khalti, Fonepay QR,
            and Cash on Delivery.
          </p>
        </div>
      </div>

      <div className="mt-12 rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="font-display text-3xl font-semibold text-foreground">
          Explore the Collection
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Discover pieces designed to stay in rotation for years.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/products">Shop Now</Link>
        </Button>
      </div>
    </div>
  );
}
