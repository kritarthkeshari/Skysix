import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeCoupon } from "@/lib/server/serialize";
import { couponSchema } from "@/lib/server/schemas";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  await connectDB();
  const docs = await Coupon.find().sort({ createdAt: -1 });
  return jsonOk({ coupons: docs.map(serializeCoupon) });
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
