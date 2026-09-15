import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { BlogPost } from "@/lib/server/models/BlogPost";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

type Params = Promise<{ slug: string }>;

export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { slug } = await params;
  await connectDB();
  const doc = await BlogPost.findOne({ slug });
  if (!doc) throw new ApiError(404, "Post not found.");
  return jsonOk({ post: doc });
});

const postUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  excerpt: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  date: z.string().optional(),
  category: z.string().min(1).optional(),
  color: z.string().optional(),
  image: z.string().optional(),
});

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { slug } = await params;
  const data = await parseBody(request, postUpdateSchema);
  if (data.content) data.content = sanitizePageHtml(data.content);
  await connectDB();
  const doc = await BlogPost.findOneAndUpdate({ slug }, { $set: data }, { new: true });
  if (!doc) throw new ApiError(404, "Post not found.");
  return jsonOk({ post: doc });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { slug } = await params;
  await connectDB();
  const doc = await BlogPost.findOneAndDelete({ slug });
  if (!doc) throw new ApiError(404, "Post not found.");
  return jsonOk({ ok: true });
});
