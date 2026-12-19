import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

describe("Authentication, JWT & Rate Limiting", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const hash = await hashPassword("SecretPass123");
    expect(hash).not.toBe("SecretPass123");
    expect(await verifyPassword("SecretPass123", hash)).toBe(true);
    expect(await verifyPassword("WrongPass", hash)).toBe(false);
  });

  it("signs and verifies JWT session tokens for web and mobile clients", async () => {
    const token = await signSessionToken({
      sub: "user_123",
      email: "admin@shopify.com.np",
      name: "Admin",
      role: "ADMIN",
    });
    const decoded = await verifySessionToken(token);
    expect(decoded?.sub).toBe("user_123");
    expect(decoded?.role).toBe("ADMIN");

    const invalid = await verifySessionToken(`${token}tampered`);
    expect(invalid).toBeNull();
  });

  it("enforces rate limits per key", () => {
    const key = `test-rate-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});
