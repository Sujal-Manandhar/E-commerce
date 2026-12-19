import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/storefront/policy-page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Legal"
      title="Privacy Policy"
      updatedAt="December 2026"
    >
      <p>
        shopify Nepal Pvt. Ltd. respects your privacy and protects your personal
        information in accordance with applicable Nepalese data protection and
        electronic commerce regulations.
      </p>
      <h2>Information We Collect</h2>
      <ul>
        <li>Contact &amp; delivery details (name, phone, email, province, district, municipality, ward, street address).</li>
        <li>Order, invoice, and payment verification references (never raw wallet PINs or card CVVs).</li>
        <li>Optional account preferences, wishlist items, and product reviews.</li>
      </ul>
      <h2>How We Use Information</h2>
      <p>
        We use your data strictly to fulfill orders, verify payments server-side,
        provide courier tracking updates, and respond to customer support requests.
      </p>
      <h2>Security</h2>
      <p>
        Passwords are salted and hashed with bcrypt, sessions are signed with
        HTTP-only cookies, and all payment gateway callbacks are verified directly
        between our servers and payment providers.
      </p>
    </PolicyPageShell>
  );
}
