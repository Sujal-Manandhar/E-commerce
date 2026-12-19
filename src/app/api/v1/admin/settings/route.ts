import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

const settingsSchema = z.object({
  storeName: z.string().min(1).optional(),
  supportEmail: z.string().email().optional(),
  supportPhone: z.string().min(4).optional(),
  defaultShippingFee: z.number().nonnegative().optional(),
  freeShippingThreshold: z.number().nonnegative().optional(),
  announcementText: z.string().optional(),
  announcementEnabled: z.boolean().optional(),
  enabledPaymentMethods: z
    .object({
      ESEWA: z.boolean(),
      KHALTI: z.boolean(),
      FONEPAY: z.boolean(),
      COD: z.boolean(),
    })
    .optional(),
  maintenanceMode: z.boolean().optional(),
});

export async function GET() {
  try {
    await requireAdminSession();
    const settings = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });
    return ok({
      ...settings,
      defaultShippingFee: Number(settings.defaultShippingFee),
      freeShippingThreshold: Number(settings.freeShippingThreshold),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = settingsSchema.parse(await req.json());
    const updated = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: body,
      create: { id: "default", ...body },
    });
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
