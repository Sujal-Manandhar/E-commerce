"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useCart } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";

function PaymentCallbackInner() {
  const searchParams = useSearchParams();
  const { clearCart } = useCart();

  const provider = searchParams.get("provider");
  const order = searchParams.get("order");
  const statusParam = searchParams.get("status");
  const dataParam = searchParams.get("data");
  const pidxParam = searchParams.get("pidx");

  const [state, setState] = useState<"verifying" | "success" | "failed">(
    statusParam === "failed" ? "failed" : "verifying"
  );
  const [message, setMessage] = useState(
    statusParam === "failed"
      ? "Payment was cancelled or declined at the gateway."
      : "Verifying your payment securely with the gateway..."
  );

  useEffect(() => {
    if (statusParam === "failed" || !order || (provider !== "esewa" && provider !== "khalti")) {
      if (statusParam !== "failed") {
        setState("failed");
        setMessage("Missing payment verification parameters.");
      }
      return;
    }

    let active = true;
    async function verify() {
      try {
        const res = await fetch("/api/v1/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber: order,
            provider,
            data: dataParam ?? undefined,
            pidx: pidxParam ?? undefined,
          }),
        });
        const json = await res.json();
        if (!active) return;
        if (res.ok && json.success) {
          clearCart();
          setState("success");
          setMessage(`Payment verified for order ${order}.`);
        } else {
          setState("failed");
          setMessage(json?.error?.message ?? "Payment verification failed.");
        }
      } catch {
        if (!active) return;
        setState("failed");
        setMessage("Network error during payment verification.");
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [provider, order, statusParam, dataParam, pidxParam, clearCart]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="rounded-xl border border-border bg-card p-8">
        {state === "verifying" && (
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" aria-hidden="true" />
        )}
        {state === "success" && (
          <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803d]" aria-hidden="true" />
        )}
        {state === "failed" && (
          <XCircle className="mx-auto h-10 w-10 text-destructive" aria-hidden="true" />
        )}

        <h1 className="mt-4 font-display text-3xl font-semibold text-foreground">
          {state === "verifying"
            ? "Verifying Payment"
            : state === "success"
            ? "Payment Confirmed"
            : "Payment Verification Failed"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>

        <div className="mt-6 flex justify-center gap-3">
          <Button asChild>
            <Link href="/account">View Orders</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/products">Return to Shop</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-20 text-center text-sm text-muted-foreground">
          Checking payment status...
        </div>
      }
    >
      <PaymentCallbackInner />
    </Suspense>
  );
}
