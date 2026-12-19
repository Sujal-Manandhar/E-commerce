import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/storefront/policy-page-shell";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal"
      title="Terms & Conditions"
      updatedAt="December 2026"
    >
      <p>
        By placing an order on shopify, you agree to these terms governing
        product pricing, order acceptance, and delivery across Nepal.
      </p>
      <h2>Pricing &amp; Currency</h2>
      <p>
        All prices are listed in Nepalese Rupees (NPR) inclusive of applicable
        local taxes unless otherwise stated. Promotional coupons are subject to
        minimum order values and expiry dates.
      </p>
      <h2>Order Verification &amp; Availability</h2>
      <p>
        Digital wallet payments are confirmed only after server-side gateway
        verification. Inventory is reserved atomically at checkout.
      </p>
    </PolicyPageShell>
  );
}
