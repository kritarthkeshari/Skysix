import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Page } from "@/lib/server/models/Page";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

export const GET = withApiHandler(async () => {
  await connectDB();
  const docs = await Page.find().sort({ title: 1 });
  return jsonOk({
    pages: docs.map((p) => ({
      slug: p.slug,
      title: p.title,
      content: p.content,
      seoTitle: p.seoTitle ?? "",
      seoDescription: p.seoDescription ?? "",
    })),
  });
});

const pageSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  content: z.string().min(1),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, pageSchema);
  data.content = sanitizePageHtml(data.content);
  await connectDB();
  const doc = await Page.create(data);
  return jsonOk({ page: doc }, 201);
});
