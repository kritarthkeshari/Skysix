import { connectDB } from "@/lib/server/db";
import { Product } from "@/lib/server/models/Product";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeAdminProduct, serializeProduct } from "@/lib/server/serialize";
import { productSchema } from "@/lib/server/schemas";

// Escape regex metacharacters so a search term is matched literally — prevents both regex injection
// and ReDoS (catastrophic backtracking) from a crafted query.
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();

  if (admin) {
    await requireAdmin();
    const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
    const search = searchParams.get("search");
    const term = search ? escapeRegex(search) : "";
    const filter: Record<string, unknown> = term
      ? { $or: [{ name: new RegExp(term, "i") }, { sku: new RegExp(term, "i") }] }
      : {};
    const [docs, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
      Product.countDocuments(filter),
    ]);
    return jsonOk({ products: docs.map(serializeAdminProduct), total, page, pageSize });
  }

  const filter: Record<string, unknown> = { status: "active" };
  const search = searchParams.get("search");
  if (search) filter.$text = { $search: search };
  const category = searchParams.get("category");
  if (category) filter.category = category;
  const brand = searchParams.get("brand");
  if (brand) filter.brand = brand;
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  if (minPrice || maxPrice) {
    const priceFilter: Record<string, number> = {};
    if (minPrice) priceFilter.$gte = Number(minPrice);
    if (maxPrice) priceFilter.$lte = Number(maxPrice);
    filter.price = priceFilter;
  }
  const availability = searchParams.get("availability");
  if (availability === "in_stock") filter.stock = { $gt: 0 };
  if (availability === "out_of_stock") filter.stock = { $lte: 0 };
  const minRating = searchParams.get("rating");
  if (minRating) filter.rating = { $gte: Number(minRating) };

  const sort = searchParams.get("sort") ?? "newest";
  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    popularity: { popularity: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
  };

  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort(sortMap[sort] ?? sortMap.newest)
      .skip(skip)
      .limit(pageSize),
    Product.countDocuments(filter),
  ]);

  return jsonOk({ products: docs.map(serializeProduct), total, page, pageSize });
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, productSchema);
  await connectDB();
  const doc = await Product.create(data);
  return jsonOk({ product: serializeAdminProduct(doc) }, 201);
});
