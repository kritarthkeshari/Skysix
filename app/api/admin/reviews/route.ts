import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, withApiHandler } from "@/lib/server/api-helpers";
import { serializeReview } from "@/lib/server/serialize";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  await connectDB();

  const filter: Record<string, unknown> = status ? { status } : {};
  const [docs, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Review.countDocuments(filter),
  ]);

  return jsonOk({ reviews: docs.map(serializeReview), total, page, pageSize });
});
