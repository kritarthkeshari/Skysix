import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { requireUser } from "@/lib/server/auth";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";

/** Public-safe listing of coupons the logged-in customer can currently use — for Account > Coupons. */
export const GET = withApiHandler(async () => {
  const user = await requireUser();
  await connectDB();

  const now = new Date();
  const docs = await Coupon.find({ status: "active", startDate: { $lte: now }, expiryDate: { $gte: now } }).sort({
    expiryDate: 1,
  });

  const usable = docs.filter((c) => {
    if (c.usageLimit && c.usedCount >= c.usageLimit) return false;
    const usedByCustomer = (c.usedBy as Record<string, number> | undefined)?.[user._id.toString()] ?? 0;
    if (usedByCustomer >= (c.customerUsageLimit ?? 1)) return false;
    return true;
  });

  return jsonOk({
    coupons: usable.map((c) => ({
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      scopeType: c.scopeType ?? "all",
      scopeValue: c.scopeValue ?? undefined,
      minOrderAmount: c.minOrderAmount ?? 0,
      expiryDate: (c.expiryDate as unknown as Date).toISOString(),
    })),
  });
});
