import { prisma } from "@/lib/prisma";
import { handleApiError, ok } from "@/lib/api-response";
import { listCategories } from "@/services/catalog.service";
import { INITIAL_CATEGORIES } from "@/lib/catalog-data";

export async function GET() {
  try {
    const categories = await listCategories();
    if (categories.length === 0) {
      return ok(INITIAL_CATEGORIES);
    }
    return ok(categories);
  } catch (err) {
    // Graceful fallback if DB is not yet migrated in preview
    if (process.env.NODE_ENV !== "production") {
      return ok(INITIAL_CATEGORIES);
    }
    return handleApiError(err);
  }
}

export async function POST() {
  return handleApiError(new Error("BAD_REQUEST: Use /api/v1/admin/categories"));
}

// Keep unused import guard clean
void prisma;
