import { NextRequest } from "next/server";
import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { requestPasswordReset } from "@/services/auth.service";

const forgotSchema = z.object({
  email: z.string().trim().email(),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`forgot:${ip}`, 5, 60_000);
    if (!rate.allowed) {
      return fail("RATE_LIMITED", "Too many reset requests.", 429);
    }

    const body = await req.json();
    const { email } = forgotSchema.parse(body);
    await requestPasswordReset(email);
    return ok({ sent: true });
  } catch (err) {
    return handleApiError(err);
  }
}
