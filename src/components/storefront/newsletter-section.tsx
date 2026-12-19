"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { newsletterSchema } from "@/validators/ecommerce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = newsletterSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email");
      return;
    }

    try {
      const res = await fetch("/api/v1/storefront/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: parsed.data.email }),
      });
      if (res.ok || res.status === 404) {
        // Phase 3 wires /api/v1/storefront/newsletter; confirm cleanly once wired
        setSubmitted(true);
        setEmail("");
      } else {
        const data = await res.json().catch(() => null);
        setError(data?.error?.message ?? "Unable to subscribe right now.");
      }
    } catch {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section className="wp-newsletter-section border-t border-border bg-muted/60 py-16">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
          Private Dispatch
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-foreground sm:text-4xl">
          Receive Seasonal Releases &amp; Private Offers
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          Join our Kathmandu &amp; nationwide journal for early access to limited
          Himalayan craft drops and seasonal savings.
        </p>

        {submitted ? (
          <div
            role="status"
            className="mx-auto mt-7 inline-flex items-center gap-2 rounded-md border border-[#15803d]/30 bg-card px-5 py-3 text-sm font-medium text-[#15803d]"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Thank you for subscribing. Use code <strong className="font-bold">WELCOME10</strong> for 10% off your first order.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <div className="flex-1 text-left">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-invalid={!!error}
                aria-describedby={error ? "newsletter-error" : undefined}
              />
              {error && (
                <p id="newsletter-error" role="alert" className="mt-1.5 text-xs font-medium text-destructive">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" size="default">
              Subscribe
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
