import { connectDB } from "@/lib/server/db";
import { Category } from "@/lib/server/models/Category";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeCategory } from "@/lib/server/serialize";
import { categorySchema } from "@/lib/server/schemas";

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();
  const filter: Record<string, unknown> = admin ? {} : { status: "active" };
  const docs = await Category.find(filter).sort({ name: 1 });
  return jsonOk({ categories: docs.map(serializeCategory) });
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, categorySchema);
  await connectDB();
  const doc = await Category.create(data);
  return jsonOk({ category: serializeCategory(doc) }, 201);
});
