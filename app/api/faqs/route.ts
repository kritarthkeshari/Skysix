import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { FaqItem } from "@/lib/server/models/FaqItem";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();
  const filter: Record<string, unknown> = admin ? {} : { status: "active" };
  const docs = await FaqItem.find(filter).sort({ order: 1, createdAt: 1 });
  return jsonOk({
    faqs: docs.map((f) => ({
      id: f._id.toString(),
      question: f.question,
      answer: f.answer,
      order: f.order,
      status: f.status,
    })),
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
  await connectDB();
  const doc = await FaqItem.create(data);
  return jsonOk({ id: doc._id.toString() }, 201);
});
