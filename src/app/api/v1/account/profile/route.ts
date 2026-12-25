import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(98|97)\d{8}$/, "Enter a valid 10-digit Nepal mobile number")
    .optional()
    .or(z.literal("")),
  preferredLanguage: z.enum(["en", "ne"]).optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { name: true },
    });
    if (!user) throw new Error("UNAUTHORIZED");
    return ok(user);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = profileUpdateSchema.parse(await req.json());

    const updated = await prisma.user.update({
      where: { id: session.sub },
      data: {
        name: body.name,
        phone: body.phone || null,
        profile: body.preferredLanguage
          ? {
              upsert: {
                create: { preferredLanguage: body.preferredLanguage },
                update: { preferredLanguage: body.preferredLanguage },
              },
            }
          : undefined,
      },
      select: { id: true, name: true, email: true, phone: true },
    });

    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
