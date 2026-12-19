import { NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { registerCustomer } from "@/services/auth.service";
import { registerSchema } from "@/validators/ecommerce";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return fail("RATE_LIMITED", "Too many registration attempts.", 429);
    }

    const body = await req.json();
    const parsed = registerSchema.parse(body);
    const result = await registerCustomer(parsed);

    await setSessionCookie(result.token);
    return ok({ user: result.user, token: result.token }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
