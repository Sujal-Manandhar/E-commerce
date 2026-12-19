import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { verifyAndConfirmOrderPayment } from "@/services/order.service";

const verifySchema = z.object({
  orderNumber: z.string().min(1),
  provider: z.enum(["esewa", "khalti"]),
  data: z.string().optional(),
  pidx: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.parse(body);

    const result = await verifyAndConfirmOrderPayment({
      orderNumber: parsed.orderNumber,
      provider: parsed.provider,
      esewaData: parsed.data,
      khaltiPidx: parsed.pidx,
    });

    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
