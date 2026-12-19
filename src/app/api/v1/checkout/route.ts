import { NextRequest } from "next/server";
import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createOrderFromCheckout } from "@/services/order.service";
import { checkoutSchema } from "@/validators/ecommerce";

const checkoutRequestSchema = checkoutSchema.extend({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Cart cannot be empty"),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`checkout:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return fail("RATE_LIMITED", "Too many checkout requests.", 429);
    }

    const session = await requireSession();
    const body = await req.json();
    const parsed = checkoutRequestSchema.parse(body);

    const result = await createOrderFromCheckout({
      userId: session?.sub ?? null,
      input: parsed,
      items: parsed.items,
    });

    return ok(result, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
