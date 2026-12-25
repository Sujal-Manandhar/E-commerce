import type { CategoryDTO, ProductDTO } from "@/types/ecommerce";

export function getTopLevelCategories(categories: CategoryDTO[]): CategoryDTO[] {
  const categoryIds = new Set(categories.map((category) => category.id));
  return categories.filter(
    (category) => !category.parentId || !categoryIds.has(category.parentId)
  );
}

export function getCategoryDepth(
  category: CategoryDTO,
  categories: CategoryDTO[]
): number {
  const parentById = new Map(
    categories.map((item) => [item.id, item.parentId ?? null])
  );
  const visited = new Set([category.id]);
  let parentId = category.parentId;
  let depth = 0;

  while (parentId && parentById.has(parentId) && !visited.has(parentId)) {
    visited.add(parentId);
    depth += 1;
    parentId = parentById.get(parentId) ?? undefined;
  }

  return depth;
}

export function matchesCategory(
  product: ProductDTO,
  selectedSlug: string,
  categories: CategoryDTO[]
): boolean {
  if (selectedSlug === "all" || product.category.slug === selectedSlug) {
    return true;
  }

  const activeCategory = categories.find(
    (category) => category.slug === selectedSlug
  );
  if (!activeCategory) return false;

  const categoryIds = new Set([activeCategory.id]);
  let previousSize = 0;
  while (categoryIds.size !== previousSize) {
    previousSize = categoryIds.size;
    for (const category of categories) {
      if (category.parentId && categoryIds.has(category.parentId)) {
        categoryIds.add(category.id);
      }
    }
  }

  return categoryIds.has(product.category.id);
}
