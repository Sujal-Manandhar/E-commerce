"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { contactSchema } from "@/validators/ecommerce";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactFormValues) => {
    await fetch("/api/v1/storefront/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    }).catch(() => null);
    setSent(true);
    reset();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          Get In Touch
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-foreground">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Questions about sizing, bulk corporate gifting, or an active order? Our
          Kathmandu support team replies within one business day.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-border bg-card p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-sm font-semibold text-foreground">
                  Showroom &amp; Dispatch Studio
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Jhamsikhel, Lalitpur Ward 3, Bagmati Province, Nepal
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-sm font-semibold text-foreground">
                  Telephone
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">+977-01-5524000</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-sm font-semibold text-foreground">
                  Email
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  support@shopify.com.np
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
              <div>
                <h2 className="font-sans text-sm font-semibold text-foreground">
                  Hours (Nepal Standard Time)
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Sunday – Friday: 10:00 AM – 6:30 PM
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div
              role="status"
              className="rounded-lg border border-[#15803d]/30 bg-card p-8 text-center"
            >
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#15803d]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">
                Message Received
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Thank you for contacting shopify. Our team will respond shortly.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSent(false)}
                className="mt-5"
              >
                Send Another Inquiry
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4 rounded-lg border border-border bg-card p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name">Full Name</Label>
                  <Input
                    id="contact-name"
                    {...register("name")}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && (
                    <p className="text-xs text-destructive">{errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    {...register("email")}
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input
                  id="contact-subject"
                  {...register("subject")}
                  aria-invalid={!!errors.subject}
                />
                {errors.subject && (
                  <p className="text-xs text-destructive">{errors.subject.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea
                  id="contact-message"
                  {...register("message")}
                  aria-invalid={!!errors.message}
                />
                {errors.message && (
                  <p className="text-xs text-destructive">{errors.message.message}</p>
                )}
              </div>

              <Button type="submit" disabled={isSubmitting} size="lg">
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
