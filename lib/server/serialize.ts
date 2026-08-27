import { ProductDoc } from "@/lib/server/models/Product";
import { OrderDoc } from "@/lib/server/models/Order";
import { CategoryDoc } from "@/lib/server/models/Category";
import { ReviewDoc } from "@/lib/server/models/Review";
import { CouponDoc } from "@/lib/server/models/Coupon";
import { BannerDoc } from "@/lib/server/models/Banner";
import { Product, ProductBadge, ProductCategory } from "@/types/product";

/** Maps a Mongoose Product document onto the frontend's Product shape (id === slug). */
export function serializeProduct(doc: ProductDoc): Product {
  return {
    id: doc.slug,
    slug: doc.slug,
    sku: doc.sku,
    name: doc.name,
    description: doc.description,
    shortDescription: doc.shortDescription,
    price: doc.price,
    originalPrice: doc.originalPrice ?? undefined,
    tax: doc.tax ?? 0,
    category: doc.category as ProductCategory,
    subCategory: doc.subCategory ?? undefined,
    brand: doc.brand ?? "Skyxis",
    stock: doc.stock,
    badge: (doc.badge as ProductBadge | null) ?? undefined,
    rating: doc.rating ?? 0,
    reviewCount: doc.reviewCount ?? 0,
    popularity: doc.popularity ?? 0,
    createdAt: (doc.createdAt as unknown as Date).toISOString(),
    images: (doc.images ?? []).map((img) => ({ color: img.color, alt: img.alt, src: img.src ?? undefined })),
    variants: (doc.variants ?? []).map((g) => ({
      name: g.name,
      options: (g.options ?? []).map((o) => ({
        label: o.label,
        value: o.value,
        priceDelta: o.priceDelta ?? undefined,
      })),
    })),
    specs: (doc.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
    highlights: (doc.highlights ?? []).map((h) => ({
      title: h.title,
      description: h.description,
      media: h.media,
      mediaType: (h.mediaType as "image" | "gif" | null) ?? "image",
    })),
    modelPath: doc.modelPath ?? undefined,
    deliveryEstimate: doc.deliveryEstimate ?? "3-5 business days",
    seoTitle: doc.seoTitle ?? undefined,
    seoDescription: doc.seoDescription ?? undefined,
    seoKeywords: doc.seoKeywords ?? undefined,
  };
}

/** Extra admin-only fields not part of the public Product shape. */
export function serializeAdminProduct(doc: ProductDoc) {
  return {
    ...serializeProduct(doc),
    _id: doc._id.toString(),
    sku: doc.sku,
    subCategory: doc.subCategory ?? "",
    brand: doc.brand ?? "Skyxis",
    tax: doc.tax ?? 0,
    weight: doc.weight ?? "",
    dimensions: doc.dimensions ?? "",
    seoTitle: doc.seoTitle ?? "",
    seoDescription: doc.seoDescription ?? "",
    seoKeywords: doc.seoKeywords ?? "",
    status: doc.status,
  };
}

export function serializeCategory(doc: CategoryDoc) {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    parent: doc.parent ? doc.parent.toString() : null,
    image: doc.image ?? undefined,
    status: doc.status,
  };
}

export function serializeOrder(doc: OrderDoc) {
  return {
    id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    email: doc.email,
    items: doc.items.map((i) => ({
      productSlug: i.productSlug,
      name: i.name,
      image: i.image ?? undefined,
      price: i.price,
      quantity: i.quantity,
      selectedVariants: (i.selectedVariants ?? {}) as Record<string, string>,
      subtotal: i.subtotal,
    })),
    address: doc.address,
    subtotal: doc.subtotal,
    discount: doc.discount ?? 0,
    couponCode: doc.couponCode ?? undefined,
    deliveryFee: doc.deliveryFee ?? 0,
    tax: doc.tax ?? 0,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    razorpayOrderId: doc.razorpayOrderId ?? undefined,
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((s) => ({
      status: s.status ?? doc.status,
      at: (s.at as unknown as Date).toISOString(),
    })),
    placedAt: (doc.createdAt as unknown as Date).toISOString(),
    postDeliveryRequestType: doc.postDeliveryRequestType ?? undefined,
    postDeliveryRequestStatus: doc.postDeliveryRequestStatus ?? "none",
    postDeliveryRequestReason: doc.postDeliveryRequestReason ?? undefined,
  };
}

export function serializeReview(doc: ReviewDoc) {
  return {
    id: doc._id.toString(),
    productSlug: doc.productSlug,
    author: doc.author,
    rating: doc.rating,
    title: doc.title,
    body: doc.body,
    images: doc.images ?? [],
    verifiedPurchase: doc.verifiedPurchase,
    status: doc.status,
    helpfulCount: doc.helpfulCount ?? 0,
    date: (doc.createdAt as unknown as Date).toISOString(),
  };
}

export function serializeCoupon(doc: CouponDoc) {
  return {
    id: doc._id.toString(),
    code: doc.code,
    discountType: doc.discountType,
    discountValue: doc.discountValue,
    scopeType: doc.scopeType ?? "all",
    scopeValue: doc.scopeValue ?? undefined,
    minOrderAmount: doc.minOrderAmount ?? 0,
    maxDiscount: doc.maxDiscount ?? undefined,
    startDate: (doc.startDate as unknown as Date).toISOString(),
    expiryDate: (doc.expiryDate as unknown as Date).toISOString(),
    usageLimit: doc.usageLimit ?? undefined,
    usedCount: doc.usedCount ?? 0,
    customerUsageLimit: doc.customerUsageLimit ?? 1,
    status: doc.status,
  };
}

export function serializeBanner(doc: BannerDoc) {
  return {
    id: doc._id.toString(),
    image: doc.image,
    title: doc.title,
    subtitle: doc.subtitle ?? undefined,
    ctaText: doc.ctaText ?? undefined,
    ctaUrl: doc.ctaUrl ?? undefined,
    startDate: doc.startDate ? (doc.startDate as unknown as Date).toISOString() : undefined,
    endDate: doc.endDate ? (doc.endDate as unknown as Date).toISOString() : undefined,
    status: doc.status,
  };
}
