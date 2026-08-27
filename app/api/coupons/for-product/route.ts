import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";

/** Public offers applicable to one product — no login required, unlike /api/coupons/active. */
export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? "";
  const category = searchParams.get("category") ?? "";

  await connectDB();
  const now = new Date();
  const docs = await Coupon.find({
    status: "active",
    startDate: { $lte: now },
    expiryDate: { $gte: now },
    $or: [
      { scopeType: "all" },
      { scopeType: { $exists: false } },
      { scopeType: "product", scopeValue: slug },
      { scopeType: "category", scopeValue: category },
    ],
  }).sort({ discountValue: -1 });

  const usable = docs.filter((c) => !c.usageLimit || c.usedCount < c.usageLimit);

  return jsonOk({
    offers: usable.map((c) => ({
      code: c.code,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minOrderAmount: c.minOrderAmount ?? 0,
      maxDiscount: c.maxDiscount ?? undefined,
    })),
  });
});
