import { connectDB } from "@/lib/server/db";
import { Product } from "@/lib/server/models/Product";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const filter = searchParams.get("filter"); // "low" | "out" | null (all)
  await connectDB();

  const query: Record<string, unknown> = {};
  if (filter === "low") query.stock = { $lte: 10, $gt: 0 };
  if (filter === "out") query.stock = { $lte: 0 };

  const search = searchParams.get("search");
  if (search) query.$or = [{ name: new RegExp(search, "i") }, { sku: new RegExp(search, "i") }];

  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const [docs, total] = await Promise.all([
    Product.find(query).sort({ stock: 1 }).select("slug name sku stock images").skip(skip).limit(pageSize),
    Product.countDocuments(query),
  ]);
  return jsonOk({
    products: docs.map((d) => ({
      slug: d.slug,
      name: d.name,
      sku: d.sku,
      stock: d.stock,
      image: d.images?.[0]?.src ?? undefined,
    })),
    total,
    page,
    pageSize,
  });
});
