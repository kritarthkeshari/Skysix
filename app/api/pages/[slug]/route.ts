import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Page } from "@/lib/server/models/Page";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

type Params = Promise<{ slug: string }>;

export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { slug } = await params;
  await connectDB();
  const doc = await Page.findOne({ slug });
  if (!doc) throw new ApiError(404, "Page not found.");
  return jsonOk({
    page: {
      slug: doc.slug,
      title: doc.title,
      content: doc.content,
      seoTitle: doc.seoTitle,
      seoDescription: doc.seoDescription,
    },
  });
});

const pageUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { slug } = await params;
  const data = await parseBody(request, pageUpdateSchema);
  if (data.content) data.content = sanitizePageHtml(data.content);
  await connectDB();
  const doc = await Page.findOneAndUpdate({ slug }, { $set: data }, { new: true });
  if (!doc) throw new ApiError(404, "Page not found.");
  return jsonOk({ page: doc });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { slug } = await params;
  await connectDB();
  const doc = await Page.findOneAndDelete({ slug });
  if (!doc) throw new ApiError(404, "Page not found.");
  return jsonOk({ ok: true });
});
