import { describe, expect, it } from "vitest";
import {
  getCategoryDepth,
  getTopLevelCategories,
  matchesCategory,
} from "@/lib/catalog-filters";
import type { CategoryDTO, ProductDTO } from "@/types/ecommerce";

const categories: CategoryDTO[] = [
  { id: "clothing", name: "Clothing", slug: "clothing" },
  { id: "parent", name: "Women", slug: "women", parentId: "clothing" },
  { id: "men", name: "Men", slug: "men", parentId: "clothing" },
  {
    id: "child",
    name: "Women clothing",
    slug: "women-clothing",
    parentId: "parent",
  },
  {
    id: "men-clothing",
    name: "Men Clothing",
    slug: "men-clothing",
    parentId: "men",
  },
  { id: "other", name: "Shoes", slug: "shoes" },
];

function product(category: CategoryDTO): ProductDTO {
  return {
    id: "product",
    name: "Cardigan",
    slug: "cardigan",
    sku: "CARDIGAN-1",
    shortDescription: "A knit cardigan",
    description: "A knit cardigan for everyday wear.",
    specifications: {},
    basePrice: 100,
    category,
    images: [],
    variants: [],
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    ratingAvg: 0,
    reviewCount: 0,
    totalStock: 1,
  };
}

describe("product category filtering", () => {
  it("keeps child categories grouped under their top-level category", () => {
    expect(
      getTopLevelCategories(categories).map((category) => category.slug)
    ).toEqual(["clothing", "shoes"]);
  });

  it("reports the nested depth of a category", () => {
    expect(getCategoryDepth(categories[3], categories)).toBe(2);
    expect(getCategoryDepth(categories[4], categories)).toBe(2);
  });

  it("matches the assigned category by slug even when category IDs differ", () => {
    expect(
      matchesCategory(
        product({ id: "database-id", name: "Women clothing", slug: "women-clothing" }),
        "women-clothing",
        categories
      )
    ).toBe(true);
  });

  it("includes products in descendant categories when a parent is selected", () => {
    expect(matchesCategory(product(categories[2]), "clothing", categories)).toBe(
      true
    );
    expect(matchesCategory(product(categories[4]), "clothing", categories)).toBe(
      true
    );
  });

  it("does not include products from unrelated categories", () => {
    expect(matchesCategory(product(categories[5]), "clothing", categories)).toBe(
      false
    );
  });
});
