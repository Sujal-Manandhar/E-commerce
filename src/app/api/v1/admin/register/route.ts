import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { setSessionCookie } from "@/lib/auth";
import { authenticateUser } from "@/services/auth.service";

const adminRegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email is required"),
  phone: z.string().optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = adminRegisterSchema.parse(await req.json());
    const email = body.email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: { message: "An account with this email already exists." } },
        { status: 409 }
      );
    }

    const adminRole = await prisma.role.upsert({
      where: { name: RoleName.ADMIN },
      update: {},
      create: {
        name: RoleName.ADMIN,
        description: "Full store administrator",
      },
    });

    const passwordHash = await bcrypt.hash(body.password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        name: body.name.trim(),
        phone: body.phone?.trim() || null,
        passwordHash,
        emailVerified: new Date(),
        roleId: adminRole.id,
        profile: {
          create: {
            preferredLanguage: "en",
            marketingOptIn: false,
          },
        },
      },
      include: { role: true },
    });

    const authResult = await authenticateUser({
      email: user.email,
      password: body.password,
    });
    await setSessionCookie(authResult.token);

    return ok({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role.name,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
