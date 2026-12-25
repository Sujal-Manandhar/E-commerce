import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: { message: "No image file provided." } },
        { status: 400 }
      );
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: { message: "Only JPG, PNG, WebP, and SVG images are supported." } },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const filename = `${Date.now()}-${safeName}`;
      const uploadDir = path.join(process.cwd(), "public", "images", "uploads");
      await mkdir(uploadDir, { recursive: true });
      await writeFile(path.join(uploadDir, filename), buffer);
      return ok({ url: `/images/uploads/${filename}` });
    } catch {
      // Fallback for read-only serverless filesystems (e.g. Vercel)
      const base64 = buffer.toString("base64");
      return ok({ url: `data:${file.type};base64,${base64}` });
    }
  } catch (err) {
    return handleApiError(err);
  }
}
