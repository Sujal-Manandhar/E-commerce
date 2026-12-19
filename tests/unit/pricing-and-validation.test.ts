import { describe, expect, it } from "vitest";
import {
  calculateDiscountPercent,
  formatNPR,
  slugify,
} from "@/lib/formatters";
import {
  calculateProvinceShippingFee,
  getDistrictsByProvince,
} from "@/lib/nepal-locations";
import { checkoutSchema, registerSchema } from "@/validators/ecommerce";

describe("NPR Formatters & Nepal Shipping", () => {
  it("formats NPR amounts cleanly in English and Nepali", () => {
    expect(formatNPR(12500, "en")).toBe("Rs. 12,500");
    expect(formatNPR(999.5, "en")).toBe("Rs. 999.50");
    expect(formatNPR(5000, "ne")).toContain("रू");
  });

  it("calculates discount percentages accurately", () => {
    expect(calculateDiscountPercent(10000, 8000)).toBe(20);
    expect(calculateDiscountPercent(10000, null)).toBe(0);
    expect(calculateDiscountPercent(10000, 12000)).toBe(0);
  });

  it("applies province shipping rates and free-shipping threshold", () => {
    expect(calculateProvinceShippingFee("Bagmati Province", 2000)).toBe(100);
    expect(calculateProvinceShippingFee("Karnali Province", 2000)).toBe(220);
    expect(calculateProvinceShippingFee("Karnali Province", 5000)).toBe(0);
  });

  it("resolves districts by Nepal province", () => {
    const districts = getDistrictsByProvince("Bagmati Province");
    expect(districts).toContain("Kathmandu");
    expect(districts).toContain("Lalitpur");
    expect(districts).toContain("Bhaktapur");
  });

  it("creates SEO-safe slugs", () => {
    expect(slugify("Mustang Cashmere Wrap Shawl!")).toBe(
      "mustang-cashmere-wrap-shawl"
    );
  });
});

describe("Zod Validation Schemas", () => {
  it("validates Nepal checkout address and phone rules", () => {
    const valid = checkoutSchema.safeParse({
      fullName: "Aarav Shrestha",
      phone: "9841234567",
      email: "aarav@example.com",
      province: "Bagmati Province",
      district: "Lalitpur",
      municipality: "Lalitpur Metropolitan City",
      wardNumber: "3",
      streetAddress: "Jhamsikhel Road 42",
      paymentMethod: "ESEWA",
    });
    expect(valid.success).toBe(true);

    const invalidPhone = checkoutSchema.safeParse({
      fullName: "Aarav Shrestha",
      phone: "12345",
      email: "aarav@example.com",
      province: "Bagmati Province",
      district: "Lalitpur",
      municipality: "Lalitpur Metropolitan City",
      wardNumber: "3",
      streetAddress: "Jhamsikhel Road 42",
      paymentMethod: "ESEWA",
    });
    expect(invalidPhone.success).toBe(false);
  });

  it("enforces strong password complexity on registration", () => {
    const weak = registerSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      password: "password",
    });
    expect(weak.success).toBe(false);

    const strong = registerSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      phone: "9801234567",
      password: "Password123",
    });
    expect(strong.success).toBe(true);
  });
});
