import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/storefront/policy-page-shell";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
};

export default function ReturnPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Customer Care"
      title="Return & Refund Policy"
      updatedAt="December 2026"
    >
      <p>
        We offer a straightforward 7-day return and size-exchange policy from the
        date your order is marked Delivered.
      </p>
      <h2>Eligibility</h2>
      <ul>
        <li>Items must be unused, unworn, unwashed, and include original tags and packaging.</li>
        <li>Defective or transit-damaged items qualify for free replacement pickup.</li>
      </ul>
      <h2>Refund Process</h2>
      <p>
        Once inspected by our Lalitpur studio, approved refunds are credited within
        3–5 business days via your original eSewa/Khalti wallet or bank transfer
        for Cash on Delivery orders.
      </p>
    </PolicyPageShell>
  );
}
