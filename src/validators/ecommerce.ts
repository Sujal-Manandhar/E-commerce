import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^(98|97)\d{8}$/, "Enter a valid 10-digit Nepal mobile number (98XXXXXXXX or 97XXXXXXXX)")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
});

export const nepalAddressSchema = z.object({
  label: z.string().trim().min(1, "Address label is required").max(40).default("Home"),
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(98|97)\d{8}$/, "Enter a valid 10-digit Nepal mobile number"),
  province: z.string().trim().min(2, "Select a province"),
  district: z.string().trim().min(2, "Select a district"),
  municipality: z.string().trim().min(2, "Enter municipality / rural municipality"),
  wardNumber: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, "Enter a valid ward number (1-35)"),
  streetAddress: z.string().trim().min(4, "Enter detailed street / tole address").max(200),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(98|97)\d{8}$/, "Enter a valid 10-digit Nepal mobile number"),
  email: z.string().trim().email("Enter a valid email address"),
  province: z.string().trim().min(2, "Select a province"),
  district: z.string().trim().min(2, "Select a district"),
  municipality: z.string().trim().min(2, "Enter municipality / VDC"),
  wardNumber: z.string().trim().regex(/^\d{1,2}$/, "Enter ward number (1-35)"),
  streetAddress: z.string().trim().min(4, "Enter detailed delivery address").max(200),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  couponCode: z.string().trim().max(32).optional().or(z.literal("")),
  paymentMethod: z.enum(["ESEWA", "KHALTI", "FONEPAY", "COD"]),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Your name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Subject is required"),
  message: z.string().trim().min(10, "Message must be at least 10 characters"),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3, "Review headline is required").max(100),
  comment: z.string().trim().min(10, "Please share at least 10 characters").max(1000),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type NepalAddressInput = z.infer<typeof nepalAddressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
