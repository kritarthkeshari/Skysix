import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { adjustStock } from "@/lib/server/stock";

const adjustSchema = z.object({
  slug: z.string().min(1),
  change: z
    .number()
    .int()
    .refine((n) => n !== 0, "Change can't be zero"),
  note: z.string().optional(),
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, adjustSchema);
  await connectDB();

  const product = await adjustStock(data.slug, data.change, "manual_adjustment", data.note);
  if (!product) throw new ApiError(404, "Product not found.");

  return jsonOk({ slug: product.slug, stock: product.stock });
});
