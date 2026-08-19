import { connectDB } from "@/lib/server/db";
import { Contact } from "@/lib/server/models/Contact";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, paginationFromSearchParams, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { contactSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "contact", 5, 60_000);
  const data = await parseBody(request, contactSchema);
  await connectDB();
  await Contact.create(data);
  return jsonOk({ ok: true }, 201);
});

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  await connectDB();
  const { page, pageSize, skip } = paginationFromSearchParams(searchParams);
  const search = searchParams.get("search");
  const filter = search
    ? {
        $or: [
          { name: new RegExp(search, "i") },
          { email: new RegExp(search, "i") },
          { subject: new RegExp(search, "i") },
        ],
      }
    : {};
  const [docs, total] = await Promise.all([
    Contact.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Contact.countDocuments(filter),
  ]);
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
    total,
    page,
    pageSize,
  });
});
