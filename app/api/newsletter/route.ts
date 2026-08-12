import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Subscriber } from "@/lib/server/models/Subscriber";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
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

export const GET = withApiHandler(async () => {
  await requireAdmin();
  await connectDB();
  const docs = await Subscriber.find().sort({ createdAt: -1 });
  return jsonOk({
    subscribers: docs.map((s) => ({
      id: s._id.toString(),
      email: s.email,
      subscribedAt: (s.createdAt as unknown as Date).toISOString(),
    })),
  });
});
