import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeCoupon } from "@/lib/server/serialize";
import { couponUpdateSchema } from "@/lib/server/schemas";

type Params = Promise<{ id: string }>;

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(request, couponUpdateSchema);
  await connectDB();

  const update: Record<string, unknown> = { ...data };
  if (data.code) update.code = data.code.toUpperCase();
  if (data.startDate) update.startDate = new Date(data.startDate);
  if (data.expiryDate) update.expiryDate = new Date(data.expiryDate);

  const doc = await Coupon.findByIdAndUpdate(id, { $set: update }, { new: true });
  if (!doc) throw new ApiError(404, "Coupon not found.");
  return jsonOk({ coupon: serializeCoupon(doc) });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Coupon.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, "Coupon not found.");
  return jsonOk({ ok: true });
});
