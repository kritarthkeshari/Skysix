import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { applyOrderRefund } from "@/lib/server/order-refund";
import { notifyOrderRefund } from "@/lib/server/order-notify";

type Params = Promise<{ orderNumber: string }>;

const refundSchema = z.object({
  // Omit for a full refund of whatever is still refundable; provide an amount for a partial refund.
  amount: z.number().positive().optional(),
});

/**
 * Admin-issued refund — the "full control after dispatch" path. Unlike the automatic refunds on
 * pre-dispatch cancellation and approved returns, this lets an admin refund a paid order (fully or
 * partially) at their discretion, e.g. a dispatched order where the customer reports an issue.
 * Amount is clamped to what's still refundable so repeated partials can't over-refund.
 */
export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { orderNumber } = await params;
  const { amount } = await parseBody(request, refundSchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");

  if (order.paymentStatus !== "successful" && order.paymentStatus !== "partially_refunded") {
    throw new ApiError(400, "Only a paid order can be refunded.");
  }

  const alreadyRefunded = order.refundAmount ?? 0;
  const remaining = Math.round((order.total - alreadyRefunded) * 100) / 100;
  if (remaining <= 0) throw new ApiError(400, "This order has already been fully refunded.");
  if (amount != null && amount > remaining) {
    throw new ApiError(400, `Refund can't exceed the ₹${remaining} still refundable on this order.`);
  }

  const attempted = await applyOrderRefund(order, amount);
  if (!attempted) throw new ApiError(400, "There's nothing left to refund on this order.");
  await order.save();

  if (order.refundStatus === "failed") {
    throw new ApiError(502, order.refundError || "The refund could not be processed by the gateway.");
  }

  await notifyOrderRefund(order);
  return jsonOk({ order: serializeOrder(order) });
});
