import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { BlogPost } from "@/lib/server/models/BlogPost";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

export const GET = withApiHandler(async () => {
  await connectDB();
  const docs = await BlogPost.find().sort({ date: -1 });
  return jsonOk({ posts: docs });
});

const postSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  content: z.string().min(1),
  date: z.string().optional(),
  category: z.string().min(1),
  color: z.string().optional(),
  image: z.string().optional(),
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, postSchema);
  await connectDB();
  const existing = await BlogPost.findOne({ slug: data.slug });
  if (existing) throw new ApiError(409, `A post with slug "${data.slug}" already exists.`);
  const doc = await BlogPost.create({ ...data, content: sanitizePageHtml(data.content) });
  return jsonOk({ post: doc }, 201);
});
