import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactSchema } from "@/validators/ecommerce";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`contact:${ip}`, 8, 60_000);
    if (!rate.allowed) {
      return fail("RATE_LIMITED", "Too many requests. Please wait a minute.", 429);
    }

    const body = await req.json();
    const parsed = contactSchema.parse(body);

    const record = await prisma.contactMessage.create({
      data: {
        name: parsed.name,
        email: parsed.email,
        phone: parsed.phone || null,
        subject: parsed.subject,
        message: parsed.message,
      },
    });

    return ok({ id: record.id, received: true }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
