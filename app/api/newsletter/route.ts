import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Subscriber } from "@/lib/server/models/Subscriber";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { rateLimit } from "@/lib/server/rate-limit";

const subscribeSchema = z.object({ email: z.string().email("Enter a valid email address.") });

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "newsletter", 5, 60_000);
  const { email } = await parseBody(request, subscribeSchema);
  await connectDB();
  await Subscriber.updateOne(
    { email: email.toLowerCase() },
    { $setOnInsert: { email: email.toLowerCase() } },
    { upsert: true }
  );
  return jsonOk({ ok: true }, 201);
});

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  await connectDB();
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const search = searchParams.get("search");
  const filter = search ? { email: new RegExp(search, "i") } : {};
  const [docs, total] = await Promise.all([
    Subscriber.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Subscriber.countDocuments(filter),
  ]);
  return jsonOk({
    subscribers: docs.map((s) => ({
      id: s._id.toString(),
      email: s.email,
      subscribedAt: (s.createdAt as unknown as Date).toISOString(),
    })),
    total,
    page,
    pageSize,
  });
});
