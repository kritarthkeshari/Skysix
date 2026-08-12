import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Coupon } from "@/lib/server/models/Coupon";
import { Product } from "@/lib/server/models/Product";
import { requireUser } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { validateCouponForOrder, CouponLineItem } from "@/lib/server/coupon-validate";

const applySchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().nonnegative(),
  items: z.array(z.object({ slug: z.string(), subtotal: z.number().nonnegative() })).default([]),
});

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const { code, subtotal, items } = await parseBody(request, applySchema);
  await connectDB();

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  const productDocs = await Product.find({ slug: { $in: items.map((i) => i.slug) } }).select("slug category");
  const categoryBySlug = new Map(productDocs.map((p) => [p.slug, p.category]));
  const lineItems: CouponLineItem[] = items.map((i) => ({
    slug: i.slug,
    category: categoryBySlug.get(i.slug) ?? "",
    subtotal: i.subtotal,
  }));

  const discount = validateCouponForOrder(coupon, subtotal, user._id.toString(), lineItems);

  return jsonOk({
    code: coupon!.code,
    discount,
    discountType: coupon!.discountType,
    discountValue: coupon!.discountValue,
  });
});
