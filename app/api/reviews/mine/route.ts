import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";
import { Product } from "@/lib/server/models/Product";
import { requireUser } from "@/lib/server/auth";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async () => {
  const user = await requireUser();
  await connectDB();

  const reviews = await Review.find({ user: user._id }).sort({ createdAt: -1 });
  const products = await Product.find({ slug: { $in: reviews.map((r) => r.productSlug) } }).select("slug name");
  const nameBySlug = new Map(products.map((p) => [p.slug, p.name]));

  return jsonOk({
    reviews: reviews.map((r) => ({
      id: r._id.toString(),
      productSlug: r.productSlug,
      productName: nameBySlug.get(r.productSlug) ?? r.productSlug,
      rating: r.rating,
      title: r.title,
      body: r.body,
      images: r.images ?? [],
      status: r.status,
      date: (r.createdAt as unknown as Date).toISOString(),
    })),
  });
});
