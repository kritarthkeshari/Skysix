import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { FaqItem } from "@/lib/server/models/FaqItem";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const search = searchParams.get("search");
  const filter: Record<string, unknown> = {
    ...(admin ? {} : { status: "active" }),
    ...(search ? { question: new RegExp(search, "i") } : {}),
  };
  const [docs, total] = await Promise.all([
    FaqItem.find(filter).sort({ order: 1, createdAt: 1 }).skip(skip).limit(pageSize),
    FaqItem.countDocuments(filter),
  ]);
  return jsonOk({
    faqs: docs.map((f) => ({
      id: f._id.toString(),
      question: f.question,
      answer: sanitizePageHtml(f.answer),
      order: f.order,
      status: f.status,
    })),
    total,
    page,
    pageSize,
  });
});

const faqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  order: z.number().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, faqSchema);
  data.answer = sanitizePageHtml(data.answer);
  await connectDB();
  const doc = await FaqItem.create(data);
  return jsonOk({ id: doc._id.toString() }, 201);
});
