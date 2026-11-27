import { ProductDoc } from "@/lib/server/models/Product";
import { OrderDoc } from "@/lib/server/models/Order";
import { CategoryDoc } from "@/lib/server/models/Category";
import { ReviewDoc } from "@/lib/server/models/Review";
import { CouponDoc } from "@/lib/server/models/Coupon";
import { BannerDoc } from "@/lib/server/models/Banner";
import { WarrantyClaimDoc } from "@/lib/server/models/WarrantyClaim";
import type { WarrantyClaim, WarrantyClaimStatus, WarrantyResolution } from "@/lib/warranty";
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
        image: o.image ?? undefined,
      })),
    })),
    specs: (doc.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
    highlightImages: doc.highlightImages ?? [],
    modelPath: doc.modelPath ?? undefined,
    deliveryEstimate: doc.deliveryEstimate ?? "3-5 business days",
    warranty: doc.warranty ?? undefined,
    warrantyMonths: doc.warrantyMonths ?? 0,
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
      warrantyMonths: i.warrantyMonths ?? undefined,
    })),
    // Plain copy: a hydrated Mongoose subdoc is circular and blows the stack when passed to a client component.
    address: {
      name: doc.address.name,
      mobile: doc.address.mobile,
      house: doc.address.house,
      street: doc.address.street,
      city: doc.address.city,
      state: doc.address.state,
      country: doc.address.country,
      pinCode: doc.address.pinCode,
    },
    subtotal: doc.subtotal,
    discount: doc.discount ?? 0,
    couponCode: doc.couponCode ?? undefined,
    deliveryFee: doc.deliveryFee ?? 0,
    tax: doc.tax ?? 0,
    total: doc.total,
    paymentMethod: doc.paymentMethod,
    paymentStatus: doc.paymentStatus,
    cashfreeOrderId: doc.cashfreeOrderId ?? undefined,
    cfOrderId: doc.cfOrderId ?? undefined,
    cfPaymentId: doc.cfPaymentId ?? undefined,
    amountPaid: doc.amountPaid ?? undefined,
    refundStatus: doc.refundStatus ?? "none",
    refundId: doc.refundId ?? undefined,
    refundAmount: doc.refundAmount ?? undefined,
    refundedAt: doc.refundedAt ? (doc.refundedAt as unknown as Date).toISOString() : undefined,
    refundError: doc.refundError ?? undefined,
    shipment: doc.shipment
      ? {
          provider: doc.shipment.provider,
          shipmentId: doc.shipment.shipmentId,
          awb: doc.shipment.awb ?? undefined,
          courierName: doc.shipment.courierName ?? undefined,
          labelUrl: doc.shipment.labelUrl ?? undefined,
          trackingUrl: doc.shipment.trackingUrl ?? undefined,
          status: doc.shipment.status ?? "created",
          trackingHistory: (doc.shipment.trackingHistory ?? []).map((h) => ({
            status: (h.status ?? "created") as string,
            rawStatus: h.rawStatus ?? undefined,
            location: h.location ?? undefined,
            at: (h.at as unknown as Date).toISOString(),
          })),
          lastSyncedAt: doc.shipment.lastSyncedAt
            ? (doc.shipment.lastSyncedAt as unknown as Date).toISOString()
            : undefined,
          error: doc.shipment.error ?? undefined,
        }
      : undefined,
    status: doc.status,
    statusHistory: (doc.statusHistory ?? []).map((s) => ({
      status: s.status ?? doc.status,
      at: (s.at as unknown as Date).toISOString(),
    })),
    estimatedDeliveryAt: doc.estimatedDeliveryAt
      ? (doc.estimatedDeliveryAt as unknown as Date).toISOString()
      : undefined,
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

export function serializeWarrantyClaim(
  doc: WarrantyClaimDoc,
  customer?: { name: string; email: string }
): WarrantyClaim {
  return {
    id: doc._id.toString(),
    claimNumber: doc.claimNumber,
    orderNumber: doc.orderNumber,
    itemIndex: doc.itemIndex,
    productSlug: doc.productSlug,
    productName: doc.productName,
    productImage: doc.productImage ?? undefined,
    selectedVariants: (doc.selectedVariants ?? {}) as Record<string, string>,
    issue: doc.issue,
    images: doc.images ?? [],
    status: doc.status as WarrantyClaimStatus,
    resolution: (doc.resolution as WarrantyResolution | null) ?? undefined,
    refundAmount: doc.refundAmount ?? undefined,
    adminNote: doc.adminNote ?? undefined,
    warrantyExpiresAt: (doc.warrantyExpiresAt as unknown as Date).toISOString(),
    history: (doc.history ?? []).map((h) => ({
      status: (h.status ?? doc.status) as WarrantyClaimStatus,
      note: h.note ?? undefined,
      at: (h.at as unknown as Date).toISOString(),
    })),
    messages: (doc.messages ?? []).map((m) => ({
      sender: (m.sender ?? "admin") as "customer" | "admin",
      body: m.body ?? "",
      at: (m.at as unknown as Date).toISOString(),
    })),
    createdAt: (doc.createdAt as unknown as Date).toISOString(),
    customerName: customer?.name,
    customerEmail: customer?.email,
  };
}
