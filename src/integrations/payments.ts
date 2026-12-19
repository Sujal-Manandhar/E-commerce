import crypto from "crypto";

export interface GatewayInitResult {
  provider: "ESEWA" | "KHALTI" | "FONEPAY" | "COD";
  redirectUrl?: string;
  formAction?: string;
  formFields?: Record<string, string>;
  pidxOrRefId?: string;
  requiresCredentialsNotice?: string;
}

export interface GatewayVerifyResult {
  verified: boolean;
  transactionId?: string;
  amountNPR?: number;
  raw: unknown;
  reason?: string;
}

// ============================================================================
// 1. eSewa ePay v2
// ============================================================================
export function createEsewaSignature(message: string, secretKey: string): string {
  return crypto
    .createHmac("sha256", secretKey)
    .update(message)
    .digest("base64");
}

export function initiateEsewaPayment(params: {
  orderNumber: string;
  totalAmountNPR: number;
  appUrl: string;
}): GatewayInitResult {
  const merchantCode = process.env.ESEWA_MERCHANT_CODE || "EPAYTEST";
  const secretKey = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
  const isProd = process.env.ESEWA_ENV === "production";

  const formAction = isProd
    ? "https://epay.esewa.com.np/api/epay/main/v2/form"
    : "https://rc-epay.esewa.com.np/api/epay/main/v2/form";

  const amountStr = params.totalAmountNPR.toFixed(2);
  const transactionUuid = `${params.orderNumber}-${Date.now()}`;
  const signedFieldNames = "total_amount,transaction_uuid,product_code";
  const signaturePayload = `total_amount=${amountStr},transaction_uuid=${transactionUuid},product_code=${merchantCode}`;
  const signature = createEsewaSignature(signaturePayload, secretKey);

  return {
    provider: "ESEWA",
    formAction,
    pidxOrRefId: transactionUuid,
    formFields: {
      amount: amountStr,
      tax_amount: "0",
      total_amount: amountStr,
      transaction_uuid: transactionUuid,
      product_code: merchantCode,
      product_service_charge: "0",
      product_delivery_charge: "0",
      success_url: `${params.appUrl}/payment/callback?provider=esewa&order=${encodeURIComponent(params.orderNumber)}`,
      failure_url: `${params.appUrl}/payment/callback?provider=esewa&status=failed&order=${encodeURIComponent(params.orderNumber)}`,
      signed_field_names: signedFieldNames,
      signature,
    },
  };
}

export async function verifyEsewaCallback(params: {
  encodedData: string;
  expectedAmountNPR: number;
}): Promise<GatewayVerifyResult> {
  const secretKey = process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q";
  const merchantCode = process.env.ESEWA_MERCHANT_CODE || "EPAYTEST";
  const isProd = process.env.ESEWA_ENV === "production";

  const decodedJson = Buffer.from(params.encodedData, "base64").toString("utf8");
  const payload = JSON.parse(decodedJson) as Record<string, string>;

  const signedFields = (payload.signed_field_names || "").split(",");
  const message = signedFields.map((f) => `${f}=${payload[f] ?? ""}`).join(",");
  const expectedSig = createEsewaSignature(message, secretKey);

  if (!payload.signature || expectedSig !== payload.signature) {
    return {
      verified: false,
      raw: payload,
      reason: "Invalid eSewa HMAC signature",
    };
  }

  const totalAmount = Number(payload.total_amount);
  if (Math.abs(totalAmount - params.expectedAmountNPR) > 0.01) {
    return {
      verified: false,
      raw: payload,
      reason: "Amount mismatch during eSewa verification",
    };
  }

  // Server-to-server status verification
  const statusBase = isProd
    ? "https://epay.esewa.com.np/api/epay/transaction/status/"
    : "https://rc-epay.esewa.com.np/api/epay/transaction/status/";

  const url = `${statusBase}?product_code=${encodeURIComponent(
    merchantCode
  )}&total_amount=${encodeURIComponent(
    payload.total_amount
  )}&transaction_uuid=${encodeURIComponent(payload.transaction_uuid)}`;

  const res = await fetch(url, { method: "GET" });
  const statusData = await res.json();

  if (statusData?.status === "COMPLETE") {
    return {
      verified: true,
      transactionId: payload.transaction_code ?? payload.transaction_uuid,
      amountNPR: totalAmount,
      raw: statusData,
    };
  }

  return {
    verified: false,
    raw: statusData,
    reason: `eSewa transaction status: ${statusData?.status ?? "UNKNOWN"}`,
  };
}

// ============================================================================
// 2. Khalti KPG-2
// ============================================================================
export async function initiateKhaltiPayment(params: {
  orderNumber: string;
  totalAmountNPR: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  appUrl: string;
}): Promise<GatewayInitResult> {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  if (!secretKey) {
    return {
      provider: "KHALTI",
      requiresCredentialsNotice:
        "KHALTI_SECRET_KEY is not configured. Add your Khalti merchant secret key in .env to initiate live/sandbox Khalti checkout.",
    };
  }

  const isProd = process.env.KHALTI_ENV === "production";
  const baseUrl = isProd
    ? "https://khalti.com/api/v2"
    : "https://dev.khalti.com/api/v2";

  const res = await fetch(`${baseUrl}/epayment/initiate/`, {
    method: "POST",
    headers: {
      Authorization: `Key ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      return_url: `${params.appUrl}/payment/callback?provider=khalti&order=${encodeURIComponent(params.orderNumber)}`,
      website_url: params.appUrl,
      amount: Math.round(params.totalAmountNPR * 100), // paisa
      purchase_order_id: params.orderNumber,
      purchase_order_name: `shopify Order ${params.orderNumber}`,
      customer_info: {
        name: params.customerName,
        email: params.customerEmail,
        phone: params.customerPhone,
      },
    }),
  });

  const data = await res.json();
  if (!res.ok || !data?.payment_url) {
    throw new Error(
      `BAD_REQUEST: Khalti initiation failed (${data?.detail ?? res.statusText})`
    );
  }

  return {
    provider: "KHALTI",
    redirectUrl: data.payment_url,
    pidxOrRefId: data.pidx,
  };
}

export async function verifyKhaltiPayment(params: {
  pidx: string;
  expectedAmountNPR: number;
}): Promise<GatewayVerifyResult> {
  const secretKey = process.env.KHALTI_SECRET_KEY;
  if (!secretKey) {
    return {
      verified: false,
      raw: null,
      reason: "KHALTI_SECRET_KEY is not configured",
    };
  }

  const isProd = process.env.KHALTI_ENV === "production";
  const baseUrl = isProd
    ? "https://khalti.com/api/v2"
    : "https://dev.khalti.com/api/v2";

  const res = await fetch(`${baseUrl}/epayment/lookup/`, {
    method: "POST",
    headers: {
      Authorization: `Key ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ pidx: params.pidx }),
  });

  const data = await res.json();
  const expectedPaisa = Math.round(params.expectedAmountNPR * 100);

  if (
    res.ok &&
    data?.status === "Completed" &&
    Number(data?.total_amount) === expectedPaisa
  ) {
    return {
      verified: true,
      transactionId: data.transaction_id ?? params.pidx,
      amountNPR: Number(data.total_amount) / 100,
      raw: data,
    };
  }

  return {
    verified: false,
    raw: data,
    reason: `Khalti verification status: ${data?.status ?? res.statusText}`,
  };
}

// ============================================================================
// 3. Fonepay Adapter Interface (Requires Merchant Approval & Credentials)
// ============================================================================
export function initiateFonepayPayment(params: {
  orderNumber: string;
  totalAmountNPR: number;
  appUrl: string;
}): GatewayInitResult {
  const merchantCode = process.env.FONEPAY_MERCHANT_CODE;
  const secretKey = process.env.FONEPAY_SECRET_KEY;

  if (!merchantCode || !secretKey) {
    return {
      provider: "FONEPAY",
      requiresCredentialsNotice:
        "Fonepay merchant credentials (FONEPAY_MERCHANT_CODE & FONEPAY_SECRET_KEY) are required after Fonepay merchant onboarding.",
    };
  }

  const isProd = process.env.FONEPAY_ENV === "production";
  const baseUrl = isProd
    ? "https://clientapi.fonepay.com/api/merchantRequest"
    : "https://dev-clientapi.fonepay.com/api/merchantRequest";

  const prn = `${params.orderNumber}-${Date.now()}`;
  const amt = params.totalAmountNPR.toFixed(2);
  const dt = new Date().toLocaleDateString("en-US"); // MM/DD/YYYY
  const ru = `${params.appUrl}/payment/callback?provider=fonepay&order=${encodeURIComponent(params.orderNumber)}`;

  // Fonepay SHA512 HMAC: PID,MD,PRN,AMT,CRN,DT,R1,R2,RU
  const dataString = `${merchantCode},P,${prn},${amt},NPR,${dt},shopify,${params.orderNumber},${ru}`;
  const dv = crypto
    .createHmac("sha512", secretKey)
    .update(dataString)
    .digest("hex");

  const query = new URLSearchParams({
    PID: merchantCode,
    MD: "P",
    PRN: prn,
    AMT: amt,
    CRN: "NPR",
    DT: dt,
    R1: "shopify",
    R2: params.orderNumber,
    RU: ru,
    DV: dv,
  });

  return {
    provider: "FONEPAY",
    redirectUrl: `${baseUrl}?${query.toString()}`,
    pidxOrRefId: prn,
  };
}
