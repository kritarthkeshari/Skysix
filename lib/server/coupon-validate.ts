import { CouponDoc } from "@/lib/server/models/Coupon";
import { ApiError } from "@/lib/server/api-helpers";

/** Shared coupon validation used by both the apply-preview endpoint and order creation. */
export function validateCouponForOrder(coupon: CouponDoc | null, subtotal: number, userId: string): number {
  if (!coupon) throw new ApiError(404, "Coupon not found.");
  if (coupon.status !== "active") throw new ApiError(400, "This coupon is no longer active.");

  const now = new Date();
  if (now < coupon.startDate) throw new ApiError(400, "This coupon isn't active yet.");
  if (now > coupon.expiryDate) throw new ApiError(400, "This coupon has expired.");

  if (subtotal < (coupon.minOrderAmount ?? 0)) {
    throw new ApiError(400, `Minimum order amount for this coupon is ${coupon.minOrderAmount}.`);
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, "This coupon has reached its usage limit.");
  }
  const usedByCustomer = (coupon.usedBy as Record<string, number> | undefined)?.[userId] ?? 0;
  if (usedByCustomer >= (coupon.customerUsageLimit ?? 1)) {
    throw new ApiError(400, "You've already used this coupon the maximum number of times.");
  }

  let discount = coupon.discountType === "percentage" ? (subtotal * coupon.discountValue) / 100 : coupon.discountValue;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  return Math.min(discount, subtotal);
}
