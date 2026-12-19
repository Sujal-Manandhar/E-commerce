import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  generateRandomToken,
  hashPassword,
  hashToken,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { sendTransactionalEmail } from "@/integrations/mailer";
import type { LoginInput, RegisterInput } from "@/validators/ecommerce";

export async function registerCustomer(input: RegisterInput) {
  const email = input.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("BAD_REQUEST: An account with this email already exists.");
  }

  if (input.phone) {
    const phoneExists = await prisma.user.findUnique({
      where: { phone: input.phone },
    });
    if (phoneExists) {
      throw new Error("BAD_REQUEST: This mobile number is already registered.");
    }
  }

  const customerRole = await prisma.role.upsert({
    where: { name: RoleName.CUSTOMER },
    update: {},
    create: { name: RoleName.CUSTOMER, description: "Customer role" },
  });

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email,
      name: input.name,
      phone: input.phone || null,
      passwordHash,
      roleId: customerRole.id,
      profile: {
        create: { preferredLanguage: "en" },
      },
    },
    include: { role: true },
  });

  // Create email verification token
  const rawToken = generateRandomToken();
  await prisma.verificationToken.create({
    data: {
      identifier: email,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  await sendTransactionalEmail({
    to: email,
    subject: "Verify your shopify email address",
    html: `<p>Welcome to shopify, ${user.name}.</p><p>Verify your email: <a href="${appUrl}/api/v1/auth/verify-email?token=${rawToken}&email=${encodeURIComponent(email)}">Verify Email</a></p>`,
  });

  const sessionToken = await signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role.name,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role.name,
    },
    token: sessionToken,
  };
}

export async function authenticateUser(input: LoginInput) {
  const email = input.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user || !user.passwordHash) {
    throw new Error("BAD_REQUEST: Invalid email or password.");
  }
  if (!user.isActive) {
    throw new Error("FORBIDDEN");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new Error("BAD_REQUEST: Invalid email or password.");
  }

  const token = await signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role.name,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role.name,
    },
    token,
  };
}

export async function requestPasswordReset(emailRaw: string) {
  const email = emailRaw.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return; // Silent success to prevent account enumeration

  const rawToken = generateRandomToken();
  await prisma.passwordResetToken.create({
    data: {
      email,
      tokenHash: hashToken(rawToken),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60),
    },
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  await sendTransactionalEmail({
    to: email,
    subject: "Reset your shopify password",
    html: `<p>Reset your password within 1 hour: <a href="${appUrl}/auth/reset-password?token=${rawToken}">Reset Password</a></p>`,
  });
}

export async function resetPasswordWithToken(rawToken: string, newPassword: string) {
  const tokenHash = hashToken(rawToken);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new Error("BAD_REQUEST: Password reset token is invalid or expired.");
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.$transaction([
    prisma.user.update({
      where: { email: record.email },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);
}
