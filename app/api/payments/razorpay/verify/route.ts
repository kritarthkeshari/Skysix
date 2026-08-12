import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { verifyRazorpaySignature } from "@/lib/server/razorpay";

const verifySchema = z.object({
  orderNumber: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const data = await parseBody(request, verifySchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: data.orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (order.razorpayOrderId !== data.razorpay_order_id) throw new ApiError(400, "Order/payment mismatch.");

  const isValid = verifyRazorpaySignature(data.razorpay_order_id, data.razorpay_payment_id, data.razorpay_signature);
  if (!isValid) {
    order.paymentStatus = "failed";
    await order.save();
    throw new ApiError(400, "Payment verification failed.");
  }

  order.paymentStatus = "successful";
  order.razorpayPaymentId = data.razorpay_payment_id;
  if (order.status === "placed") {
    order.status = "confirmed";
    order.statusHistory.push({ status: "confirmed", at: new Date() });
  }
  await order.save();

  return jsonOk({ order: serializeOrder(order) });
});
