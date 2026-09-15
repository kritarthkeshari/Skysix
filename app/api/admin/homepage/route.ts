import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { getHomepageContent, HomepageContent } from "@/lib/server/models/HomepageContent";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  await connectDB();
  const content = await getHomepageContent();
  return jsonOk({ content });
});

const homepageSchema = z.object({
  heroTitle: z.string().min(1).optional(),
  heroSubtitle: z.string().min(1).optional(),
  statementText: z.string().min(1).optional(),
  showDeals: z.boolean().optional(),
  showTestimonials: z.boolean().optional(),
  showNewArrivals: z.boolean().optional(),
  showBestSellers: z.boolean().optional(),
  showPromoBanner: z.boolean().optional(),
  showNewsletter: z.boolean().optional(),
  brandStoryHeading: z.string().min(1).optional(),
  brandStoryText: z.string().min(1).optional(),
  brandStoryStats: z.array(z.object({ value: z.string().min(1), label: z.string().min(1) })).optional(),
  benefits: z.array(z.object({ title: z.string().min(1), description: z.string().min(1) })).optional(),
});

export const PUT = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, homepageSchema);
  await connectDB();
  const content = await HomepageContent.findByIdAndUpdate("home", { $set: data }, { new: true, upsert: true });
  return jsonOk({ content });
});
