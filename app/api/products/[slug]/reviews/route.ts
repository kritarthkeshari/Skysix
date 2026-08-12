import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";
import { Order } from "@/lib/server/models/Order";
import { Product } from "@/lib/server/models/Product";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeReview } from "@/lib/server/serialize";
import { reviewCreateSchema } from "@/lib/server/schemas";

type Params = Promise<{ slug: string }>;

export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const { pageSize, skip } = paginationFromSearchParams(searchParams);
  await connectDB();

  const filter = { productSlug: slug, status: "approved" as const };
  const [docs, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Review.countDocuments(filter),
  ]);

  const distributionAgg = await Review.aggregate([
    { $match: filter },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
  ]);
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let ratingSum = 0;
  for (const row of distributionAgg) {
    const bucket = Math.min(5, Math.max(1, Math.round(row._id))) as 1 | 2 | 3 | 4 | 5;
    distribution[bucket] += row.count;
    ratingSum += row._id * row.count;
  }
  const average = total === 0 ? 0 : Math.round((ratingSum / total) * 10) / 10;

  return jsonOk({
    reviews: docs.map(serializeReview),
    hasMore: skip + docs.length < total,
    summary: { average, total, distribution },
  });
});

export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { slug } = await params;
  const data = await parseBody(request, reviewCreateSchema);
  await connectDB();

  const product = await Product.findOne({ slug });
  if (!product) throw new ApiError(404, "Product not found.");

  const purchased = await Order.exists({
    user: user._id,
    status: { $nin: ["cancelled"] },
    "items.productSlug": slug,
  });
  if (!purchased) throw new ApiError(403, "Only customers who purchased this product can review it.");

  const alreadyReviewed = await Review.exists({ productSlug: slug, user: user._id });
  if (alreadyReviewed) throw new ApiError(409, "You've already reviewed this product.");

  const doc = await Review.create({
    productSlug: slug,
    user: user._id,
    author: user.name,
    rating: data.rating,
    title: data.title,
    body: data.body,
    images: data.images ?? [],
    verifiedPurchase: true,
    status: "pending",
  });

  return jsonOk({ review: serializeReview(doc) }, 201);
});
