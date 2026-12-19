import { NextRequest } from "next/server";
import { z } from "zod";
import { handleApiError, ok } from "@/lib/api-response";
import { resetPasswordWithToken } from "@/services/auth.service";

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, password } = resetSchema.parse(body);
    await resetPasswordWithToken(token, password);
    return ok({ reset: true });
  } catch (err) {
    return handleApiError(err);
  }
}
