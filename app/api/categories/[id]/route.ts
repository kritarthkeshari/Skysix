import { connectDB } from "@/lib/server/db";
import { Category } from "@/lib/server/models/Category";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeCategory } from "@/lib/server/serialize";
import { categorySchema } from "@/lib/server/schemas";

type Params = Promise<{ id: string }>;

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(request, categorySchema.partial());
  await connectDB();
  const doc = await Category.findByIdAndUpdate(id, { $set: data }, { new: true });
  if (!doc) throw new ApiError(404, "Category not found.");
  return jsonOk({ category: serializeCategory(doc) });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Category.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, "Category not found.");
  return jsonOk({ ok: true });
});
