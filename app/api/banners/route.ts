import { connectDB } from "@/lib/server/db";
import { Banner } from "@/lib/server/models/Banner";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeBanner } from "@/lib/server/serialize";
import { bannerSchema } from "@/lib/server/schemas";

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();

  if (admin) {
    await requireAdmin();
    const docs = await Banner.find().sort({ createdAt: -1 });
    return jsonOk({ banners: docs.map(serializeBanner) });
  }

  const now = new Date();
  const docs = await Banner.find({
    status: "active",
    $and: [
      { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] },
    ],
  }).sort({ createdAt: -1 });
  return jsonOk({ banners: docs.map(serializeBanner) });
});

export const POST = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, bannerSchema);
  await connectDB();
  const doc = await Banner.create({
    ...data,
    startDate: data.startDate ? new Date(data.startDate) : undefined,
    endDate: data.endDate ? new Date(data.endDate) : undefined,
  });
  return jsonOk({ banner: serializeBanner(doc) }, 201);
});
