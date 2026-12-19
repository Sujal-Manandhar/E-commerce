import { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { createCloudinaryUploadSignature } from "@/integrations/cloudinary";

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = await req.json().catch(() => ({}));
    const folder =
      typeof body.folder === "string" ? body.folder : "shopify/products";
    const signaturePayload = createCloudinaryUploadSignature(folder);
    return ok(signaturePayload);
  } catch (err) {
    return handleApiError(err);
  }
}
