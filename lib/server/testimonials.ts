import { connectDB } from "@/lib/server/db";
import { Review } from "@/lib/server/models/Review";

export interface Testimonial {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  productSlug: string;
}

/** Highest-rated approved reviews across the catalogue, for the homepage testimonials strip. */
export async function getTopTestimonials(limit = 6): Promise<Testimonial[]> {
  await connectDB();
  const docs = await Review.find({ status: "approved", rating: { $gte: 4 } })
    .sort({ rating: -1, helpfulCount: -1, createdAt: -1 })
    .limit(limit);
  return docs.map((d) => ({
    id: d._id.toString(),
    author: d.author,
    rating: d.rating,
    title: d.title,
    body: d.body,
    productSlug: d.productSlug,
  }));
}
