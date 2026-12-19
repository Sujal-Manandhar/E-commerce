"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const HERO_SLIDES = [
  {
    badge: "Mega Deals · Use Code WELCOME10 for 10% Off",
    title: "Big Savings on Everyday Essentials & Tech.",
    description:
      "Shop electronics, fashion, accessories, and home essentials at unbeatable NPR prices—with fast delivery across all 7 provinces.",
    primaryCta: { label: "Shop All Deals", href: "/products" },
    secondaryCta: { label: "New Arrivals", href: "/products?sort=newest" },
    image: "/images/hero-ecommerce.jpg",
    imageAlt: "Curated electronics, accessories, and home essentials",
    overlayLabel: "Featured Collection",
    overlayText: "Up to 30% off on Electronics, Fashion & Home Essentials",
  },
  {
    badge: "Audio & Smart Tech · Express Delivery",
    title: "Wireless Audio & Precision Desk Gear.",
    description:
      "Upgrade your daily setup with noise-cancelling headphones, fast wireless chargers, and modern workspace essentials.",
    primaryCta: { label: "Shop Electronics", href: "/products?category=everyday-tech" },
    secondaryCta: { label: "Best Sellers", href: "/products?sort=bestselling" },
    image: "/images/prod-headphones.jpg",
    imageAlt: "Wireless noise-cancelling headphones",
    overlayLabel: "Top Rated Tech",
    overlayText: "1-Year Warranty & Same-Day Valley Dispatch",
  },
  {
    badge: "Travel & Lifestyle · Built to Last",
    title: "Bags, Apparel & Modern Home Living.",
    description:
      "Discover durable travel duffels, everyday apparel, and minimalist homeware—priced transparently in NPR.",
    primaryCta: { label: "Explore Fashion", href: "/products?category=fashion-apparel" },
    secondaryCta: { label: "View All", href: "/products" },
    image: "/images/prod-duffel.jpg",
    imageAlt: "Weekender duffel bag and travel essentials",
    overlayLabel: "New Season Arrivals",
    overlayText: "Free Nationwide Shipping on orders over Rs. 5,000",
  },
];

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const nextSlide = () =>
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevSlide = () =>
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = HERO_SLIDES[activeIndex];

  return (
    <section
      className="wp-hero-section relative border-b border-border bg-card select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const diff = touchStartX.current - e.changedTouches[0].clientX;
        if (diff > 45) nextSlide();
        else if (diff < -45) prevSlide();
        touchStartX.current = null;
      }}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-12">
        <div className="space-y-5 lg:col-span-6">
          <Badge variant="outline" className="wp-hero-stagger border-accent/40 text-accent">
            {slide.badge}
          </Badge>
          <h1 className="wp-hero-stagger font-display text-3xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
            {slide.title}
          </h1>
          <p className="wp-hero-stagger max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {slide.description}
          </p>
          <div className="wp-hero-stagger flex flex-wrap items-center gap-3 pt-1">
            <Button asChild size="lg" className="transition-transform active:scale-[0.98]">
              <Link href={slide.primaryCta.href}>
                {slide.primaryCta.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="transition-transform active:scale-[0.98]">
              <Link href={slide.secondaryCta.href}>{slide.secondaryCta.label}</Link>
            </Button>
          </div>
          <div className="wp-hero-stagger grid grid-cols-3 gap-4 border-t border-border pt-5 text-xs text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground">All 7 Provinces</p>
              <p className="mt-0.5">Express Courier</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Digital &amp; COD</p>
              <p className="mt-0.5">eSewa, Khalti, Fonepay</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">7-Day Returns</p>
              <p className="mt-0.5">Hassle-free exchange</p>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-6">
          <div className="wp-hero-media relative aspect-[4/5] max-h-[500px] w-full overflow-hidden rounded-xl border border-border bg-white shadow-md">
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-all duration-500"
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-border/70 bg-card/90 p-3.5 backdrop-blur-md">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">
                {slide.overlayLabel}
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {slide.overlayText}
              </p>
            </div>
          </div>

          {/* Prev / Next Slide Buttons */}
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-md backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-md backdrop-blur-xs transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Slide Dots */}
      <div className="flex items-center justify-center gap-2 pb-4">
        {HERO_SLIDES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${
              idx === activeIndex
                ? "w-6 bg-accent"
                : "w-2 bg-border hover:bg-muted-foreground"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
