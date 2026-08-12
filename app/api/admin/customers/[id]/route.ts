import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { Order } from "@/lib/server/models/Order";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";

type Params = Promise<{ id: string }>;

export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  await connectDB();

  const user = await User.findById(id);
  if (!user || user.role !== "customer") throw new ApiError(404, "Customer not found.");
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });

  return jsonOk({
    customer: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      mobile: user.phone ?? "",
      status: user.status,
      registrationDate: (user.createdAt as unknown as Date).toISOString(),
      addresses: user.addresses,
    },
    orders: orders.map(serializeOrder),
  });
});

const statusSchema = z.object({ status: z.enum(["active", "disabled"]) });

export const PATCH = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const { status } = await parseBody(request, statusSchema);
  await connectDB();

  const user = await User.findByIdAndUpdate(id, { $set: { status } }, { new: true });
  if (!user) throw new ApiError(404, "Customer not found.");
  return jsonOk({ ok: true, status: user.status });
});
