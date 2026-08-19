import { connectDB } from "@/lib/server/db";
import { Banner } from "@/lib/server/models/Banner";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeBanner } from "@/lib/server/serialize";
import { bannerSchema } from "@/lib/server/schemas";
import { getActiveBanners } from "@/lib/server/banners";

export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const admin = searchParams.get("admin") === "true";
  await connectDB();

  if (admin) {
    await requireAdmin();
    const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
    const search = searchParams.get("search");
    const filter = search ? { title: new RegExp(search, "i") } : {};
    const [docs, total] = await Promise.all([
      Banner.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
      Banner.countDocuments(filter),
    ]);
    return jsonOk({ banners: docs.map(serializeBanner), total, page, pageSize });
  }

  return jsonOk({ banners: await getActiveBanners() });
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
