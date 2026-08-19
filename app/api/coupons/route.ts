import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeCoupon } from "@/lib/server/serialize";
import { couponSchema } from "@/lib/server/schemas";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  await connectDB();
  const { searchParams } = new URL(request.url);
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const search = searchParams.get("search");
  const filter = search ? { code: new RegExp(search, "i") } : {};
  const [docs, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Coupon.countDocuments(filter),
  ]);
  return jsonOk({ coupons: docs.map(serializeCoupon), total, page, pageSize });
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, couponSchema);
  await connectDB();
  const doc = await Coupon.create({
    ...data,
    code: data.code.toUpperCase(),
    startDate: new Date(data.startDate),
    expiryDate: new Date(data.expiryDate),
  });
  return jsonOk({ coupon: serializeCoupon(doc) }, 201);
});
