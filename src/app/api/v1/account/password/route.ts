import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { hashPassword, requireSession, verifyPassword } from "@/lib/auth";

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const { currentPassword, newPassword } = passwordChangeSchema.parse(body);

    const user = await prisma.user.findUnique({ where: { id: session.sub } });
    if (!user || !user.passwordHash) {
      throw new Error("BAD_REQUEST: Password login is not enabled for this account.");
    }

    const valid = await verifyPassword(currentPassword, user.passwordHash);
    if (!valid) {
      throw new Error("BAD_REQUEST: Current password is incorrect.");
    }

    const nextHash = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: nextHash },
    });

    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}
