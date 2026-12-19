import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/storefront/policy-page-shell";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers about ordering, NPR payments, delivery across Nepal, and returns.",
};

const FAQS = [
  {
    q: "Which payment methods are supported in Nepal?",
    a: "You can pay securely in NPR using eSewa, Khalti, Fonepay QR, or Cash on Delivery (COD). Digital wallet payments are verified server-side before order confirmation.",
  },
  {
    q: "How long does delivery take across Nepal?",
    a: "Kathmandu, Lalitpur, and Bhaktapur orders arrive within 1-2 business days. Major cities in Gandaki, Koshi, Madhesh, and Lumbini take 2-4 business days; Karnali and Sudurpashchim take 4-7 business days.",
  },
  {
    q: "When is shipping free?",
    a: "Orders totaling Rs. 5,000 or more qualify for complimentary shipping across all 7 provinces.",
  },
  {
    q: "Can I check out as a guest without creating an account?",
    a: "Yes. Both guest checkout and registered customer checkout are supported.",
  },
  {
    q: "How do I track my order?",
    a: "Signed-in customers can view real-time 9-stage order tracking and courier tracking numbers inside Account → Orders & Tracking.",
  },
];

export default function FaqPage() {
  return (
    <PolicyPageShell
      eyebrow="Help Center"
      title="Frequently Asked Questions"
      updatedAt="December 2026"
    >
      <div className="space-y-4">
        {FAQS.map((item) => (
          <details
            key={item.q}
            className="rounded-lg border border-border bg-card p-5"
          >
            <summary className="cursor-pointer font-sans text-base font-semibold text-foreground">
              {item.q}
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </PolicyPageShell>
  );
}
