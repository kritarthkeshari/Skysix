import { z } from "zod";

export const addressSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: z.string().min(6, "Enter a valid mobile number"),
  house: z.string().min(1, "House/Building is required"),
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  pinCode: z.string().min(3, "PIN/ZIP code is required"),
  isDefault: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
  code: z.string().length(6, "Enter the 6-digit code"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export const verifyOtpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  otp: z.string().length(6, "Enter the 6-digit code"),
});

export const productVariantOptionSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  priceDelta: z.number().optional(),
  image: z.string().optional(),
});

export const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  sku: z.string().min(1),
  category: z.enum(["Headphones", "Earbuds", "Accessories"]),
  subCategory: z.string().optional(),
  brand: z.string().optional(),
  shortDescription: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  tax: z.number().min(0).optional(),
  stock: z.number().min(0),
  weight: z.string().optional(),
  dimensions: z.string().optional(),
  badge: z.enum(["New", "Bestseller", "Limited Edition"]).nullable().optional(),
  images: z.array(z.object({ color: z.string(), alt: z.string(), src: z.string().optional() })).default([]),
  variants: z.array(z.object({ name: z.string(), options: z.array(productVariantOptionSchema) })).default([]),
  specs: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  highlightImages: z.array(z.string()).optional(),
  modelPath: z.string().optional(),
  deliveryEstimate: z.string().optional(),
  warranty: z.string().optional(),
  warrantyMonths: z.number().int().min(0).max(120).optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  seoKeywords: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  parent: z.string().nullable().optional(),
  image: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const couponSchema = z
  .object({
    code: z.string().min(1),
    discountType: z.enum(["percentage", "fixed"]),
    discountValue: z.number().positive(),
    scopeType: z.enum(["all", "category", "product"]).optional(),
    scopeValue: z.string().optional(),
    minOrderAmount: z.number().min(0).optional(),
    maxDiscount: z.number().positive().optional(),
    startDate: z.string(),
    expiryDate: z.string(),
    usageLimit: z.number().positive().optional(),
    customerUsageLimit: z.number().positive().optional(),
    status: z.enum(["active", "inactive"]).optional(),
  })
  .refine((data) => data.scopeType === "all" || !data.scopeType || Boolean(data.scopeValue?.trim()), {
    message: "Pick a category or product for a scoped coupon.",
    path: ["scopeValue"],
  });

export const couponUpdateSchema = z.object({
  code: z.string().min(1).optional(),
  discountType: z.enum(["percentage", "fixed"]).optional(),
  discountValue: z.number().positive().optional(),
  scopeType: z.enum(["all", "category", "product"]).optional(),
  scopeValue: z.string().optional(),
  minOrderAmount: z.number().min(0).optional(),
  maxDiscount: z.number().positive().optional(),
  startDate: z.string().optional(),
  expiryDate: z.string().optional(),
  usageLimit: z.number().positive().optional(),
  customerUsageLimit: z.number().positive().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const bannerSchema = z.object({
  image: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  ctaText: z.string().optional(),
  ctaUrl: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const contactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(1),
  message: z.string().min(1),
});

export const orderCreateSchema = z.object({
  addressId: z.string().optional(),
  address: addressSchema.omit({ isDefault: true }).optional(),
  items: z.array(
    z.object({
      slug: z.string(),
      quantity: z.number().positive(),
      selectedVariants: z.record(z.string(), z.string()).default({}),
    })
  ),
  couponCode: z.string().optional(),
  paymentMethod: z.enum(["cashfree", "cod"]),
});

export const reviewCreateSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(1),
  body: z.string().min(1),
  images: z.array(z.string()).optional(),
});

export const orderStatusUpdateSchema = z.object({
  status: z
    .enum([
      "placed",
      "confirmed",
      "processing",
      "packed",
      "shipped",
      "out_for_delivery",
      "delivered",
      "cancelled",
      "returned",
    ])
    .optional(),
  paymentStatus: z.enum(["pending", "successful", "failed", "refunded", "partially_refunded"]).optional(),
});
