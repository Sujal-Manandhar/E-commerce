import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { newsletterSchema } from "@/validators/ecommerce";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`newsletter:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return fail("RATE_LIMITED", "Too many requests. Please wait a minute.", 429);
    }

    const body = await req.json();
    const parsed = newsletterSchema.parse(body);

    const subscriber = await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.email.toLowerCase() },
      update: { isActive: true },
      create: { email: parsed.email.toLowerCase() },
    });

    return ok({ subscribed: true, email: subscriber.email }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
