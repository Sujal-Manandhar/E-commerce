"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Eye, EyeOff, ShieldPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const adminRegisterFormSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type AdminRegisterForm = z.infer<typeof adminRegisterFormSchema>;

export default function AdminRegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminRegisterForm>({
    resolver: zodResolver(adminRegisterFormSchema),
  });

  const onSubmit = async (values: AdminRegisterForm) => {
    setServerError(null);
    try {
      const res = await fetch("/api/v1/admin/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setServerError(json?.error?.message ?? "Failed to create admin account.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setServerError("Network error while creating admin account.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-primary px-4 py-12 text-primary-foreground">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-card p-8 text-card-foreground shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldPlus className="h-5 w-5 text-amber-400" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              Administrator Setup
            </p>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Create Admin Account
            </h1>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Register a separate administrator account to manage products, orders,
          customers, and store settings.
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-destructive bg-destructive/5 p-3 text-xs font-medium text-destructive"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-reg-name">Full Name</Label>
            <Input
              id="admin-reg-name"
              placeholder="Store Administrator"
              {...register("name")}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-reg-email">Admin Email</Label>
            <Input
              id="admin-reg-email"
              type="email"
              autoComplete="email"
              placeholder="admin@store.com"
              {...register("email")}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-reg-phone">Phone (Optional)</Label>
            <Input
              id="admin-reg-phone"
              type="tel"
              placeholder="9801000000"
              {...register("phone")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-reg-password">Password</Label>
            <div className="relative">
              <Input
                id="admin-reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="pr-10"
                {...register("password")}
                aria-invalid={!!errors.password}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>

          <Button
            type="submit"
            variant="accent"
            size="lg"
            disabled={isSubmitting}
            className="w-full font-semibold"
          >
            {isSubmitting ? "Creating Account..." : "Create Admin Account"}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Storefront
          </Link>
          <Link
            href="/admin/login"
            className="font-semibold text-accent hover:underline"
          >
            Already an admin? Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
