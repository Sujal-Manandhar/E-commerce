import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireAdminSession } from "@/lib/auth";
import { INDUSTRY_PRESETS } from "@/lib/industry-presets";

const importPresetSchema = z.object({
  presetKey: z.string().min(1),
  replaceExisting: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    await requireAdminSession();
    return ok(
      INDUSTRY_PRESETS.map((p) => ({
        key: p.key,
        name: p.name,
        description: p.description,
        categoryCount: p.categories.length,
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminSession();
    const body = importPresetSchema.parse(await req.json());
    const preset = INDUSTRY_PRESETS.find((p) => p.key === body.presetKey);

    if (!preset) {
      return fail("NOT_FOUND", "Industry preset not found.", 404);
    }

    const imported = await prisma.$transaction(async (tx) => {
      if (body.replaceExisting) {
        await tx.productCategory.updateMany({
          data: { isActive: false },
        });
      }

      const created: string[] = [];
      for (let i = 0; i < preset.categories.length; i++) {
        const cat = preset.categories[i];
        const parentCat = await tx.productCategory.upsert({
          where: { slug: cat.slug },
          update: {
            name: cat.name,
            description: cat.description,
            isActive: true,
            sortOrder: i,
          },
          create: {
            name: cat.name,
            slug: cat.slug,
            description: cat.description,
            isActive: true,
            sortOrder: i,
          },
        });
        created.push(cat.name);

        for (let j = 0; j < cat.subcategories.length; j++) {
          const sub = cat.subcategories[j];
          await tx.productCategory.upsert({
            where: { slug: sub.slug },
            update: {
              name: sub.name,
              description: sub.description,
              parentId: parentCat.id,
              isActive: true,
              sortOrder: j,
            },
            create: {
              name: sub.name,
              slug: sub.slug,
              description: sub.description,
              parentId: parentCat.id,
              isActive: true,
              sortOrder: j,
            },
          });
          created.push(`${cat.name} > ${sub.name}`);
        }
      }
      return created;
    });

    return ok({
      preset: preset.name,
      importedCategories: imported,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
