import { connectDB } from "@/lib/server/db";
import { Product as ProductModel } from "@/lib/server/models/Product";
import { Order } from "@/lib/server/models/Order";
import { serializeProduct } from "@/lib/server/serialize";
import { Product, ProductCategory } from "@/types/product";

/**
 * Server-only data access for the public catalogue — used from Server Components
 * (pages) that render straight from the DB, no HTTP round-trip to our own API.
 */

export async function getAllProducts(): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({ status: "active" }).sort({ createdAt: -1 });
  return docs.map(serializeProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  await connectDB();
  const doc = await ProductModel.findOne({ slug, status: "active" });
  return doc ? serializeProduct(doc) : undefined;
}

export async function getCategories(): Promise<ProductCategory[]> {
  await connectDB();
  const categories = await ProductModel.distinct("category", { status: "active" });
  return categories as ProductCategory[];
}

export async function getFeaturedProducts(limit = 3): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({ status: "active" }).sort({ popularity: -1 }).limit(limit);
  return docs.map(serializeProduct);
}

export async function getNewArrivals(limit = 4): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({ status: "active" }).sort({ createdAt: -1 }).limit(limit);
  return docs.map(serializeProduct);
}

export async function getBestSellers(limit = 4): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({
    status: "active",
    $or: [{ badge: "Bestseller" }, { popularity: { $gte: 80 } }],
  })
    .sort({ popularity: -1 })
    .limit(limit);
  return docs.map(serializeProduct);
}

/** Products currently marked down — originalPrice set and higher than price. */
export async function getDealsProducts(limit = 4): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({
    status: "active",
    originalPrice: { $exists: true, $ne: null, $gt: 0 },
    $expr: { $gt: ["$originalPrice", "$price"] },
  })
    .sort({ popularity: -1 })
    .limit(limit);
  return docs.map(serializeProduct);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  await connectDB();
  const docs = await ProductModel.find({
    status: "active",
    slug: { $ne: product.slug },
    category: product.category,
  })
    .sort({ popularity: -1 })
    .limit(limit);
  return docs.map(serializeProduct);
}

/** Products most often ordered alongside this one, ranked by co-occurrence count. */
export async function getFrequentlyBoughtTogether(product: Product, limit = 3): Promise<Product[]> {
  await connectDB();
  const agg: { _id: string; count: number }[] = await Order.aggregate([
    { $match: { "items.productSlug": product.slug, status: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    { $match: { "items.productSlug": { $ne: product.slug } } },
    { $group: { _id: "$items.productSlug", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: limit },
  ]);
  if (agg.length === 0) return [];

  const docs = await ProductModel.find({ slug: { $in: agg.map((r) => r._id) }, status: "active" });
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  return agg
    .map((r) => bySlug.get(r._id))
    .filter((d) => d !== undefined)
    .map((d) => serializeProduct(d));
}
