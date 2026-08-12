import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireAdmin, requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";

type Params = Promise<{ orderNumber: string }>;

const requestSchema = z.object({ reason: z.string().min(1, "Tell us what's wrong with the item.") });

export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { orderNumber } = await params;
  const { reason } = await parseBody(request, requestSchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (order.status !== "delivered") throw new ApiError(400, "Replacements can only be requested for delivered orders.");
  if (order.replacementStatus === "requested")
    throw new ApiError(409, "A replacement request is already pending for this order.");

  order.replacementStatus = "requested";
  order.replacementReason = reason;
  await order.save();

  return jsonOk({ order: serializeOrder(order) });
});

const decisionSchema = z.object({ decision: z.enum(["approved", "rejected"]) });

export const PATCH = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { orderNumber } = await params;
  const { decision } = await parseBody(request, decisionSchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.replacementStatus !== "requested") throw new ApiError(400, "No pending replacement request on this order.");

  order.replacementStatus = decision;
  await order.save();

  return jsonOk({ order: serializeOrder(order) });
});
