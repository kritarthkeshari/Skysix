import { connectDB } from "@/lib/server/db";
import { Contact } from "@/lib/server/models/Contact";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { contactSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "contact", 5, 60_000);
  const data = await parseBody(request, contactSchema);
  await connectDB();
  await Contact.create(data);
  return jsonOk({ ok: true }, 201);
});

export const GET = withApiHandler(async () => {
  await requireAdmin();
  await connectDB();
  const docs = await Contact.find().sort({ createdAt: -1 });
  return jsonOk({
    enquiries: docs.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      email: d.email,
      phone: d.phone ?? "",
      subject: d.subject,
      message: d.message,
      status: d.status,
      createdAt: (d.createdAt as unknown as Date).toISOString(),
    })),
  });
});
