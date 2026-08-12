import { connectDB } from "@/lib/server/db";
import { Product } from "@/lib/server/models/Product";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeAdminProduct, serializeProduct } from "@/lib/server/serialize";
import { productSchema } from "@/lib/server/schemas";

type Params = Promise<{ slug: string }>;

export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { slug } = await params;
  await connectDB();
  const doc = await Product.findOne({ slug });
  if (!doc) throw new ApiError(404, "Product not found.");
  return jsonOk({ product: serializeProduct(doc) });
});

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { slug } = await params;
  const data = await parseBody(request, productSchema.partial());
  await connectDB();
  const doc = await Product.findOneAndUpdate({ slug }, { $set: data }, { new: true });
  if (!doc) throw new ApiError(404, "Product not found.");
  return jsonOk({ product: serializeAdminProduct(doc) });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { slug } = await params;
  await connectDB();
  const doc = await Product.findOneAndDelete({ slug });
  if (!doc) throw new ApiError(404, "Product not found.");
  return jsonOk({ ok: true });
});
