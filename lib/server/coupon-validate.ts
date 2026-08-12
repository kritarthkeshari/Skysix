import { CouponDoc } from "@/lib/server/models/Coupon";
import { ApiError } from "@/lib/server/api-helpers";

export interface CouponLineItem {
  slug: string;
  category: string;
  subtotal: number;
}

/**
 * Shared coupon validation used by both the apply-preview endpoint and order creation.
 * `cartSubtotal` gates eligibility (minOrderAmount) and caps the final discount; `items`
 * determines the base the discount is actually computed against — the whole cart for an
 * "all"-scoped coupon, or only the matching product/category line items for a scoped one.
 */
export function validateCouponForOrder(
  coupon: CouponDoc | null,
  cartSubtotal: number,
  userId: string,
  items: CouponLineItem[]
): number {
  if (!coupon) throw new ApiError(404, "Coupon not found.");
  if (coupon.status !== "active") throw new ApiError(400, "This coupon is no longer active.");

  const now = new Date();
  if (now < coupon.startDate) throw new ApiError(400, "This coupon isn't active yet.");
  if (now > coupon.expiryDate) throw new ApiError(400, "This coupon has expired.");

  if (cartSubtotal < (coupon.minOrderAmount ?? 0)) {
    throw new ApiError(400, `Minimum order amount for this coupon is ${coupon.minOrderAmount}.`);
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, "This coupon has reached its usage limit.");
  }
  const usedByCustomer = (coupon.usedBy as Record<string, number> | undefined)?.[userId] ?? 0;
  if (usedByCustomer >= (coupon.customerUsageLimit ?? 1)) {
    throw new ApiError(400, "You've already used this coupon the maximum number of times.");
  }

  const scopeType = coupon.scopeType ?? "all";
  let eligibleBase = cartSubtotal;
  if (scopeType === "category") {
    eligibleBase = items.filter((i) => i.category === coupon.scopeValue).reduce((s, i) => s + i.subtotal, 0);
  } else if (scopeType === "product") {
    eligibleBase = items.filter((i) => i.slug === coupon.scopeValue).reduce((s, i) => s + i.subtotal, 0);
  }
  if (eligibleBase <= 0) {
    const label = scopeType === "category" ? "that category" : "that product";
    throw new ApiError(400, `This coupon only applies to ${label}, which isn't in your cart.`);
  }

  let discount =
    coupon.discountType === "percentage" ? (eligibleBase * coupon.discountValue) / 100 : coupon.discountValue;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, eligibleBase);
  return Math.min(discount, cartSubtotal);
}
