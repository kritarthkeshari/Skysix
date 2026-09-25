import { connectDB } from "@/lib/server/db";
import { WarrantyClaim } from "@/lib/server/models/WarrantyClaim";
import { User } from "@/lib/server/models/User";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, withApiHandler } from "@/lib/server/api-helpers";
import { serializeWarrantyClaim } from "@/lib/server/serialize";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  await connectDB();

  const filter: Record<string, unknown> = {};
  const status = searchParams.get("status");
  if (status) filter.status = status;
  const search = searchParams.get("search")?.trim();
  if (search) {
    const re = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ claimNumber: re }, { orderNumber: re }, { productName: re }];
  }

  const [docs, total] = await Promise.all([
    WarrantyClaim.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    WarrantyClaim.countDocuments(filter),
  ]);

  const users = await User.find({ _id: { $in: docs.map((d) => d.user) } }).select("name email");
  const userById = new Map(users.map((u) => [u._id.toString(), { name: u.name, email: u.email }]));

  return jsonOk({
    claims: docs.map((d) => serializeWarrantyClaim(d, userById.get(d.user.toString()))),
    total,
    page,
    pageSize,
  });
});
