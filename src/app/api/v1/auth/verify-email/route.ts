import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  const email = req.nextUrl.searchParams.get("email")?.toLowerCase();

  if (!token || !email) {
    return NextResponse.redirect(new URL("/auth/login?verified=invalid", req.url));
  }

  const record = await prisma.verificationToken.findUnique({
    where: {
      identifier_tokenHash: {
        identifier: email,
        tokenHash: hashToken(token),
      },
    },
  });

  if (!record || record.expiresAt < new Date()) {
    return NextResponse.redirect(new URL("/auth/login?verified=expired", req.url));
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { email },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.delete({ where: { id: record.id } }),
  ]);

  return NextResponse.redirect(new URL("/account?verified=true", req.url));
}
