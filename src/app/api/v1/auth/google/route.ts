import { NextRequest, NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, signSessionToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const redirectUri = `${appUrl}/api/v1/auth/google`;

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "OAUTH_NOT_CONFIGURED",
          message:
            "Google OAuth requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.",
        },
      },
      { status: 501 }
    );
  }

  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    googleAuthUrl.searchParams.set("client_id", clientId);
    googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
    googleAuthUrl.searchParams.set("response_type", "code");
    googleAuthUrl.searchParams.set("scope", "openid email profile");
    return NextResponse.redirect(googleAuthUrl.toString());
  }

  // Exchange authorization code for tokens
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    return NextResponse.redirect(new URL("/auth/login?error=google_oauth", req.url));
  }

  const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const profile = await profileRes.json();
  if (!profile?.email) {
    return NextResponse.redirect(new URL("/auth/login?error=google_email", req.url));
  }

  const customerRole = await prisma.role.upsert({
    where: { name: RoleName.CUSTOMER },
    update: {},
    create: { name: RoleName.CUSTOMER },
  });

  const user = await prisma.user.upsert({
    where: { email: profile.email.toLowerCase() },
    update: {
      name: profile.name ?? undefined,
      image: profile.picture ?? undefined,
      emailVerified: new Date(),
    },
    create: {
      email: profile.email.toLowerCase(),
      name: profile.name ?? "Google Customer",
      image: profile.picture ?? null,
      emailVerified: new Date(),
      roleId: customerRole.id,
      profile: { create: { preferredLanguage: "en" } },
    },
    include: { role: true },
  });

  const jwt = await signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role.name,
  });
  await setSessionCookie(jwt);

  return NextResponse.redirect(new URL("/account", req.url));
}
