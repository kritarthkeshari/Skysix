import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeReview } from "@/lib/server/serialize";
import { recomputeProductRating } from "@/lib/server/review-aggregate";

type Params = Promise<{ id: string }>;

const moderateSchema = z.object({ status: z.enum(["approved", "rejected"]) });

export const PATCH = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const { status } = await parseBody(request, moderateSchema);
  await connectDB();

  const review = await Review.findByIdAndUpdate(id, { $set: { status } }, { new: true });
  if (!review) throw new ApiError(404, "Review not found.");
  await recomputeProductRating(review.productSlug);

  return jsonOk({ review: serializeReview(review) });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();

  const review = await Review.findByIdAndDelete(id);
  if (!review) throw new ApiError(404, "Review not found.");
  await recomputeProductRating(review.productSlug);

  return jsonOk({ ok: true });
});
