import { NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { setSessionCookie } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { authenticateUser } from "@/services/auth.service";
import { loginSchema } from "@/validators/ecommerce";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!rate.allowed) {
      return fail("RATE_LIMITED", "Too many login attempts. Try again later.", 429);
    }

    const body = await req.json();
    const parsed = loginSchema.parse(body);
    const result = await authenticateUser(parsed);

    await setSessionCookie(result.token);
    return ok({ user: result.user, token: result.token });
  } catch (err) {
    return handleApiError(err);
  }
}
