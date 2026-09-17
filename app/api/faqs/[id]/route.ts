import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { FaqItem } from "@/lib/server/models/FaqItem";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

type Params = Promise<{ id: string }>;

const faqUpdateSchema = z.object({
  question: z.string().min(1).optional(),
  answer: z.string().min(1).optional(),
  order: z.number().optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(request, faqUpdateSchema);
  if (data.answer) data.answer = sanitizePageHtml(data.answer);
  await connectDB();
  const doc = await FaqItem.findByIdAndUpdate(id, { $set: data }, { new: true });
  if (!doc) throw new ApiError(404, "FAQ not found.");
  return jsonOk({ ok: true });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await FaqItem.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, "FAQ not found.");
  return jsonOk({ ok: true });
});
