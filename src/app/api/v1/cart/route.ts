import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { getCurrentSession } from "@/lib/auth";

const cartItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
  guestToken: z.string().optional(),
});

async function resolveCart(userId?: string | null, guestToken?: string | null) {
  if (userId) {
    return prisma.cart.upsert({
      where: { userId },
      update: {},
      create: { userId },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: { include: { images: { where: { isPrimary: true } } } },
                inventory: true,
              },
            },
          },
        },
      },
    });
  }
  if (!guestToken) return null;
  return prisma.cart.upsert({
    where: { guestToken },
    update: {},
    create: {
      guestToken,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14),
    },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { include: { images: { where: { isPrimary: true } } } },
              inventory: true,
            },
          },
        },
      },
    },
  });
}

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    const guestToken = req.nextUrl.searchParams.get("guestToken");
    const cart = await resolveCart(session?.sub, guestToken);
    if (!cart) return ok({ items: [] });

    return ok({
      id: cart.id,
      items: cart.items.map((item) => ({
        id: item.id,
        productId: item.variant.productId,
        productSlug: item.variant.product.slug,
        productName: item.variant.product.name,
        variantId: item.variantId,
        variantName: item.variant.name,
        sku: item.variant.sku,
        imageUrl: item.variant.product.images[0]?.url ?? "/images/prod-shawl.svg",
        unitPrice: Number(
          item.variant.priceOverride ??
            item.variant.product.discountPrice ??
            item.variant.product.basePrice
        ),
        regularPrice: Number(item.variant.product.basePrice),
        quantity: item.quantity,
        maxStock: Math.max(
          0,
          (item.variant.inventory?.quantityOnHand ?? 0) -
            (item.variant.inventory?.reservedQuantity ?? 0)
        ),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    const body = cartItemSchema.parse(await req.json());
    const cart = await resolveCart(session?.sub, body.guestToken);
    if (!cart) {
      throw new Error("BAD_REQUEST: Provide authenticated session or guestToken.");
    }

    const updated = await prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId: cart.id, variantId: body.variantId } },
      update: { quantity: body.quantity },
      create: {
        cartId: cart.id,
        variantId: body.variantId,
        quantity: body.quantity,
      },
    });
    return ok(updated, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    const variantId = req.nextUrl.searchParams.get("variantId");
    const guestToken = req.nextUrl.searchParams.get("guestToken");
    const cart = await resolveCart(session?.sub, guestToken);
    if (!cart) return ok({ cleared: true });

    if (variantId) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, variantId },
      });
    } else {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
    return ok({ cleared: true });
  } catch (err) {
    return handleApiError(err);
  }
}
