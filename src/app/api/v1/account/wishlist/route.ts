import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";

const wishlistSchema = z.object({ productId: z.string().min(1) });

export async function GET() {
  try {
    const session = await requireSession();
    const items = await prisma.wishlist.findMany({
      where: { userId: session.sub },
      select: { productId: true },
    });
    return ok(items.map((i) => i.productId));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const { productId } = wishlistSchema.parse(await req.json());
    const item = await prisma.wishlist.upsert({
      where: { userId_productId: { userId: session.sub, productId } },
      update: {},
      create: { userId: session.sub, productId },
    });
    return ok(item, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const { productId } = wishlistSchema.parse(await req.json());
    await prisma.wishlist.deleteMany({
      where: { userId: session.sub, productId },
    });
    return ok({ removed: true });
  } catch (err) {
    return handleApiError(err);
  }
}
