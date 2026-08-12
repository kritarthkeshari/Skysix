import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";
import { getCurrentUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";

type Params = Promise<{ id: string }>;

export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { id } = await params;
  const user = await getCurrentUser();
  await connectDB();

  const review = await Review.findById(id);
  if (!review) throw new ApiError(404, "Review not found.");

  if (user && review.helpfulBy.some((u) => u.toString() === user._id.toString())) {
    return jsonOk({ helpfulCount: review.helpfulCount });
  }

  review.helpfulCount += 1;
  if (user) review.helpfulBy.push(user._id);
  await review.save();

  return jsonOk({ helpfulCount: review.helpfulCount });
});
