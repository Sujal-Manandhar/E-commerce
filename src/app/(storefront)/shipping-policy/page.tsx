import type { Metadata } from "next";
import { PolicyPageShell } from "@/components/storefront/policy-page-shell";
import { NEPAL_PROVINCES } from "@/lib/nepal-locations";

export const metadata: Metadata = {
  title: "Shipping Policy",
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPageShell
      eyebrow="Fulfillment"
      title="Shipping Policy"
      updatedAt="December 2026"
    >
      <p>
        We deliver to every district across Nepal&apos;s 7 provinces. Orders over
        Rs. 5,000 qualify for complimentary nationwide shipping.
      </p>
      <h2>Province Rates &amp; Estimated Transit Times</h2>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase tracking-wider text-foreground">
            <tr>
              <th className="px-4 py-3">Province</th>
              <th className="px-4 py-3">Standard Fee</th>
              <th className="px-4 py-3">Estimated Delivery</th>
            </tr>
          </thead>
          <tbody>
            {NEPAL_PROVINCES.map((prov) => (
              <tr key={prov.id} className="border-t border-border">
                <td className="px-4 py-3 font-medium text-foreground">{prov.name}</td>
                <td className="px-4 py-3 tabular-nums">Rs. {prov.baseShippingFee}</td>
                <td className="px-4 py-3">{prov.estimatedDays}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PolicyPageShell>
  );
}
