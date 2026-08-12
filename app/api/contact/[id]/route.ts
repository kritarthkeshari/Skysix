import { connectDB } from "@/lib/server/db";
import { Contact } from "@/lib/server/models/Contact";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";

type Params = Promise<{ id: string }>;

export const PATCH = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Contact.findByIdAndUpdate(id, { $set: { status: "read" } }, { new: true });
  if (!doc) throw new ApiError(404, "Enquiry not found.");
  return jsonOk({ ok: true });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();
  const doc = await Contact.findByIdAndDelete(id);
  if (!doc) throw new ApiError(404, "Enquiry not found.");
  return jsonOk({ ok: true });
});
