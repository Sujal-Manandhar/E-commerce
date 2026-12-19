import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiFailure {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function ok<T>(
  data: T,
  status = 200,
  meta?: Record<string, unknown>
): NextResponse<ApiSuccess<T>> {
  return NextResponse.json(
    meta ? { success: true, data, meta } : { success: true, data },
    { status }
  );
}

export function fail(
  code: string,
  message: string,
  status = 400,
  details?: unknown
): NextResponse<ApiFailure> {
  return NextResponse.json(
    {
      success: false,
      error: details ? { code, message, details } : { code, message },
    },
    { status }
  );
}

export function handleApiError(err: unknown): NextResponse<ApiFailure> {
  if (err instanceof ZodError) {
    return fail(
      "VALIDATION_ERROR",
      err.issues[0]?.message ?? "Invalid request payload",
      400,
      err.issues
    );
  }
  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED") {
      return fail("UNAUTHORIZED", "Authentication required", 401);
    }
    if (err.message === "FORBIDDEN") {
      return fail("FORBIDDEN", "Insufficient permissions", 403);
    }
    if (err.message.startsWith("BAD_REQUEST:")) {
      return fail("BAD_REQUEST", err.message.replace("BAD_REQUEST:", "").trim(), 400);
    }
    if (err.message.startsWith("NOT_FOUND:")) {
      return fail("NOT_FOUND", err.message.replace("NOT_FOUND:", "").trim(), 404);
    }
  }
  console.error("[API_ERROR]", err);
  return fail("INTERNAL_ERROR", "An unexpected server error occurred", 500);
}
