import { Review } from "@/lib/server/models/Review";
import { Product } from "@/lib/server/models/Product";

/** Recomputes a product's public rating/reviewCount from its approved reviews. Call after any moderation change. */
export async function recomputeProductRating(productSlug: string): Promise<void> {
  const approved = await Review.find({ productSlug, status: "approved" });
  const reviewCount = approved.length;
  const rating =
    reviewCount === 0 ? 0 : Math.round((approved.reduce((s, r) => s + r.rating, 0) / reviewCount) * 10) / 10;
  await Product.updateOne({ slug: productSlug }, { $set: { rating, reviewCount } });
}
