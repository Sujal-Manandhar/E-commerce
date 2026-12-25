import { PrismaClient, RoleName } from "@prisma/client";
import bcrypt from "bcryptjs";
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from "../src/lib/catalog-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding shopify PostgreSQL database...");

  // 1. Roles
  const customerRole = await prisma.role.upsert({
    where: { name: RoleName.CUSTOMER },
    update: {},
    create: { name: RoleName.CUSTOMER, description: "Standard storefront shopper" },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: RoleName.ADMIN },
    update: {},
    create: { name: RoleName.ADMIN, description: "Full store administrator" },
  });

  await prisma.role.upsert({
    where: { name: RoleName.STAFF },
    update: {},
    create: { name: RoleName.STAFF, description: "Order and inventory staff" },
  });

  // 2. Demo Admin & Customer Users
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 12);
  const customerPasswordHash = await bcrypt.hash("Customer@12345", 12);

  await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: {
      passwordHash: adminPasswordHash,
      roleId: adminRole.id,
    },
    create: {
      email: "admin@gmail.com",
      name: "Store Administrator",
      phone: "9801000001",
      passwordHash: adminPasswordHash,
      emailVerified: new Date(),
      roleId: adminRole.id,
      profile: {
        create: { preferredLanguage: "en", marketingOptIn: false },
      },
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "customer@shopify.com.np" },
    update: {},
    create: {
      email: "customer@shopify.com.np",
      name: "Aarav Shrestha",
      phone: "9841000002",
      passwordHash: customerPasswordHash,
      emailVerified: new Date(),
      roleId: customerRole.id,
      profile: {
        create: { preferredLanguage: "en", marketingOptIn: true },
      },
      addresses: {
        create: {
          label: "Home",
          fullName: "Aarav Shrestha",
          phone: "9841000002",
          province: "Bagmati Province",
          district: "Lalitpur",
          municipality: "Lalitpur Metropolitan City",
          wardNumber: "3",
          streetAddress: "Jhamsikhel Road, House 42",
          isDefault: true,
        },
      },
    },
  });

  // 3. Categories
  const categoryMap = new Map<string, string>();
  for (let i = 0; i < INITIAL_CATEGORIES.length; i++) {
    const cat = INITIAL_CATEGORIES[i];
    const created = await prisma.productCategory.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        nameNe: cat.nameNe,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: i,
      },
      create: {
        name: cat.name,
        nameNe: cat.nameNe,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: i,
      },
    });
    categoryMap.set(cat.slug, created.id);
  }
  const existingCategories = await prisma.productCategory.findMany({
    where: { isActive: true },
    select: { id: true, slug: true },
  });
  for (const category of existingCategories) {
    categoryMap.set(category.slug, category.id);
  }
  const clothingCategoryId = categoryMap.get("clothing");
  const menCategoryId = categoryMap.get("men");
  const womenCategoryId = categoryMap.get("women");
  const menClothingCategory = await prisma.productCategory.findFirst({
    where: { name: "Men Clothing", isActive: true },
    select: { id: true },
  });
  const womenClothingCategoryId = categoryMap.get("women-clothing");
  if (clothingCategoryId && menCategoryId) {
    await prisma.productCategory.update({
      where: { id: menCategoryId },
      data: { parentId: clothingCategoryId },
    });
  }
  if (clothingCategoryId && womenCategoryId) {
    await prisma.productCategory.update({
      where: { id: womenCategoryId },
      data: { parentId: clothingCategoryId },
    });
  }
  if (menCategoryId && menClothingCategory) {
    await prisma.productCategory.update({
      where: { id: menClothingCategory.id },
      data: { parentId: menCategoryId },
    });
  }
  if (womenCategoryId && womenClothingCategoryId) {
    await prisma.productCategory.update({
      where: { id: womenClothingCategoryId },
      data: { parentId: womenCategoryId },
    });
  }

  // 4. Products, Images, Variants & Inventory
  for (const prod of INITIAL_PRODUCTS) {
    const categoryId = categoryMap.get(prod.category.slug);
    if (!categoryId) continue;

    const existingProduct = await prisma.product.findUnique({
      where: { slug: prod.slug },
    });

    if (existingProduct && existingProduct.sku !== prod.sku) {
      console.warn(
        `Skipping seed product "${prod.name}" because its slug belongs to another SKU.`
      );
      continue;
    }

    let syncedProductId = existingProduct?.id;

    if (existingProduct) {
      await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
          name: prod.name,
          nameNe: prod.nameNe,
          sku: prod.sku,
          shortDescription: prod.shortDescription,
          description: prod.description,
          specifications: prod.specifications,
          basePrice: prod.basePrice,
          discountPrice: prod.discountPrice,
          categoryId,
          isFeatured: prod.isFeatured,
          isBestSeller: prod.isBestSeller,
          isNewArrival: prod.isNewArrival,
          ratingAvg: prod.ratingAvg,
          reviewCount: prod.reviewCount,
          images: {
            deleteMany: {},
            create: prod.images.map((img) => ({
              url: img.url,
              altText: img.altText,
              isPrimary: img.isPrimary,
              sortOrder: img.sortOrder,
            })),
          },
        },
      });
    } else {
      const createdProduct = await prisma.product.create({
        data: {
          name: prod.name,
          nameNe: prod.nameNe,
          slug: prod.slug,
          sku: prod.sku,
          shortDescription: prod.shortDescription,
          description: prod.description,
          specifications: prod.specifications,
          basePrice: prod.basePrice,
          discountPrice: prod.discountPrice,
          categoryId,
          isFeatured: prod.isFeatured,
          isBestSeller: prod.isBestSeller,
          isNewArrival: prod.isNewArrival,
          ratingAvg: prod.ratingAvg,
          reviewCount: prod.reviewCount,
          images: {
            create: prod.images.map((img) => ({
              url: img.url,
              altText: img.altText,
              isPrimary: img.isPrimary,
              sortOrder: img.sortOrder,
            })),
          },
          variants: {
            create: prod.variants.map((variant) => ({
              sku: variant.sku,
              name: variant.name,
              size: variant.size,
              color: variant.color,
              priceOverride: variant.priceOverride,
              inventory: {
                create: {
                  quantityOnHand: variant.stockAvailable,
                  reservedQuantity: 0,
                  lowStockThreshold: 5,
                },
              },
            })),
          },
        },
      });

      syncedProductId = createdProduct.id;
    }

    if (syncedProductId && prod.reviews && prod.reviews.length > 0) {
      for (const [reviewIndex, seedReview] of prod.reviews.entries()) {
        let reviewUserId = demoCustomer.id;
        if (reviewIndex > 0) {
          const reviewEmail = `review-${prod.slug}-${reviewIndex}@shopify.com.np`;
          const reviewUser = await prisma.user.upsert({
            where: { email: reviewEmail },
            update: { name: seedReview.authorName },
            create: {
              email: reviewEmail,
              name: seedReview.authorName,
              roleId: customerRole.id,
              emailVerified: new Date(),
            },
          });
          reviewUserId = reviewUser.id;
        }

        const existingReview = await prisma.review.findFirst({
          where: {
            productId: syncedProductId,
            userId: reviewUserId,
          },
        });

        if (existingReview) {
          await prisma.review.update({
            where: { id: existingReview.id },
            data: {
              rating: seedReview.rating,
              title: seedReview.title,
              comment: seedReview.comment,
              verifiedPurchase: true,
              isApproved: true,
            },
          });
        } else {
          await prisma.review.create({
            data: {
              productId: syncedProductId,
              userId: reviewUserId,
              rating: seedReview.rating,
              title: seedReview.title,
              comment: seedReview.comment,
              verifiedPurchase: true,
              isApproved: true,
            },
          });
        }
      }
    }
  }

  // 5. Coupons
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      description: "10% off on orders above Rs. 1,500",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderAmount: 1500,
      maxDiscountAmount: 2500,
      usageLimit: 1000,
      isActive: true,
    },
  });

  await prisma.coupon.upsert({
    where: { code: "NEPAL500" },
    update: {},
    create: {
      code: "NEPAL500",
      description: "Flat Rs. 500 off on orders above Rs. 4,000",
      discountType: "FIXED",
      discountValue: 500,
      minOrderAmount: 4000,
      usageLimit: 500,
      isActive: true,
    },
  });

  // 6. Store Settings
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "shopify",
      supportEmail: "support@shopify.com.np",
      supportPhone: "+977-01-5524000",
      address: "Jhamsikhel, Lalitpur Ward 3, Bagmati Province, Nepal",
      currency: "NPR",
      defaultShippingFee: 150,
      freeShippingThreshold: 5000,
      announcementText:
        "Free delivery across Nepal on orders above Rs. 5,000 · eSewa, Khalti, Fonepay & COD accepted",
      announcementEnabled: true,
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
