import { connectDB } from "@/lib/server/db";
import { Banner } from "@/lib/server/models/Banner";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeBanner } from "@/lib/server/serialize";
import { bannerSchema } from "@/lib/server/schemas";

type Params = Promise<{ id: string }>;

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const data = await parseBody(request, bannerSchema.partial());
  await connectDB();

  const update: Record<string, unknown> = { ...data };
  if (data.startDate) update.startDate = new Date(data.startDate);
  if (data.endDate) update.endDate = new Date(data.endDate);

  const doc = await Banner.findByIdAndUpdate(id, { $set: update }, { new: true });
  if (!doc) throw new ApiError(404, "Banner not found.");
  return jsonOk({ banner: serializeBanner(doc) });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Banner.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, "Banner not found.");
  return jsonOk({ ok: true });
});
