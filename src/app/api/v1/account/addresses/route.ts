import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireSession } from "@/lib/auth";
import { nepalAddressSchema } from "@/validators/ecommerce";

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    const body = await req.json();
    const parsed = nepalAddressSchema.parse(body);

    const address = await prisma.$transaction(async (tx) => {
      if (parsed.isDefault) {
        await tx.address.updateMany({
          where: { userId: session.sub },
          data: { isDefault: false },
        });
      }
      return tx.address.create({
        data: {
          userId: session.sub,
          label: parsed.label,
          fullName: parsed.fullName,
          phone: parsed.phone,
          province: parsed.province,
          district: parsed.district,
          municipality: parsed.municipality,
          wardNumber: parsed.wardNumber,
          streetAddress: parsed.streetAddress,
          landmark: parsed.landmark || null,
          isDefault: parsed.isDefault,
        },
      });
    });

    return ok(address, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireSession();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) throw new Error("BAD_REQUEST: Address id is required.");

    await prisma.address.deleteMany({
      where: { id, userId: session.sub },
    });
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
