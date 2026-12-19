import { prisma } from "@/lib/prisma";
import { ok } from "@/lib/api-response";

export async function GET() {
  let database = "disconnected";
  try {
    await prisma.$queryRaw`SELECT 1`;
    database = "connected";
  } catch {
    database = "unavailable";
  }

  return ok({
    status: "ok",
    service: "shopify-api-v1",
    database,
    timestamp: new Date().toISOString(),
  });
}
