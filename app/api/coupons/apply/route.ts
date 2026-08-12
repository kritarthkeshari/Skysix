import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { requireUser } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { validateCouponForOrder } from "@/lib/server/coupon-validate";

const applySchema = z.object({ code: z.string().min(1), subtotal: z.number().nonnegative() });

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const { code, subtotal } = await parseBody(request, applySchema);
  await connectDB();

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  const discount = validateCouponForOrder(coupon, subtotal, user._id.toString());

  return jsonOk({
    code: coupon!.code,
    discount,
    discountType: coupon!.discountType,
    discountValue: coupon!.discountValue,
  });
});
