import { describe, expect, it } from "vitest";
import {
  createEsewaSignature,
  initiateEsewaPayment,
  initiateFonepayPayment,
  initiateKhaltiPayment,
} from "@/integrations/payments";

describe("Nepal Payment Gateway Adapters", () => {
  it("generates deterministic HMAC-SHA256 signature for eSewa v2", () => {
    const sig1 = createEsewaSignature(
      "total_amount=100.00,transaction_uuid=ORD-1,product_code=EPAYTEST",
      "8gBm/:&EnhH.1/q"
    );
    const sig2 = createEsewaSignature(
      "total_amount=100.00,transaction_uuid=ORD-1,product_code=EPAYTEST",
      "8gBm/:&EnhH.1/q"
    );
    expect(sig1).toBe(sig2);
    expect(sig1.length).toBeGreaterThan(20);
  });

  it("builds signed eSewa form fields pointing to sandbox by default", () => {
    const res = initiateEsewaPayment({
      orderNumber: "SHP-2026-1001",
      totalAmountNPR: 2500,
      appUrl: "http://localhost:3000",
    });
    expect(res.provider).toBe("ESEWA");
    expect(res.formAction).toContain("epay.esewa.com.np");
    expect(res.formFields?.total_amount).toBe("2500.00");
    expect(res.formFields?.signature).toBeTruthy();
  });

  it("reports credential requirement cleanly when Khalti/Fonepay keys are unset", async () => {
    delete process.env.KHALTI_SECRET_KEY;
    delete process.env.FONEPAY_MERCHANT_CODE;
    delete process.env.FONEPAY_SECRET_KEY;

    const khalti = await initiateKhaltiPayment({
      orderNumber: "SHP-2026-1002",
      totalAmountNPR: 1500,
      customerName: "Test",
      customerEmail: "test@example.com",
      customerPhone: "9841000000",
      appUrl: "http://localhost:3000",
    });
    expect(khalti.requiresCredentialsNotice).toContain("KHALTI_SECRET_KEY");

    const fonepay = initiateFonepayPayment({
      orderNumber: "SHP-2026-1003",
      totalAmountNPR: 1500,
      appUrl: "http://localhost:3000",
    });
    expect(fonepay.requiresCredentialsNotice).toContain("FONEPAY_MERCHANT_CODE");
  });
});
