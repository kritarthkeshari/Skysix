import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { getCurrentUser, requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { notifyOrderStatusChange } from "@/lib/server/order-notify";
import { orderStatusUpdateSchema } from "@/lib/server/schemas";

type Params = Promise<{ orderNumber: string }>;

export const GET = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const { orderNumber } = await params;
  await connectDB();
  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");

  const user = await getCurrentUser();
  const isOwner = user && order.user.toString() === user._id.toString();
  const isAdmin = user?.role === "admin";
  if (!isOwner && !isAdmin) throw new ApiError(403, "You don't have access to this order.");

  return jsonOk({ order: serializeOrder(order) });
});

export const PATCH = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { orderNumber } = await params;
  const data = await parseBody(request, orderStatusUpdateSchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");

  const statusChanged = Boolean(data.status && data.status !== order.status);
  if (data.status && statusChanged) {
    order.status = data.status;
    order.statusHistory.push({ status: data.status, at: new Date() });
  }
  if (data.paymentStatus) order.paymentStatus = data.paymentStatus;
  await order.save();

  // Keep the customer in the loop when an admin moves the order by hand, too.
  if (statusChanged) await notifyOrderStatusChange(order);

  return jsonOk({ order: serializeOrder(order) });
});
