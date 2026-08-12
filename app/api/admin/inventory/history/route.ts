import { connectDB } from "@/lib/server/db";
import { StockHistory } from "@/lib/server/models/StockHistory";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  await connectDB();

  const filter = slug ? { productSlug: slug } : {};
  const [docs, total] = await Promise.all([
    StockHistory.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    StockHistory.countDocuments(filter),
  ]);

  return jsonOk({
    history: docs.map((h) => ({
      id: h._id.toString(),
      productSlug: h.productSlug,
      change: h.change,
      resultingStock: h.resultingStock,
      reason: h.reason,
      note: h.note ?? "",
      at: (h.createdAt as unknown as Date).toISOString(),
    })),
    total,
    page,
    pageSize,
  });
});
