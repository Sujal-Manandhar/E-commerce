"use client";

import { useEffect } from "react";
import gsap from "gsap";

/**
 * Attaches lightweight GSAP entrance animations to the storefront homepage.
 * Keeps all cards visible by default so nothing is ever hidden by scroll triggers.
 */
export function GsapHomepageEffects() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
      heroTl
        .from(".wp-hero-stagger", {
          y: 18,
          duration: 0.55,
          stagger: 0.08,
          clearProps: "transform",
        })
        .from(
          ".wp-hero-media",
          {
            scale: 0.98,
            duration: 0.65,
            clearProps: "transform",
          },
          "-=0.4"
        );
    });

    return () => ctx.revert();
  }, []);

  return null;
}
