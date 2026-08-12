import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { adjustStock } from "@/lib/server/stock";
import { refundRazorpayPayment } from "@/lib/server/razorpay";

const CANCELLABLE_STATUSES = ["placed", "confirmed", "processing"];

type Params = Promise<{ orderNumber: string }>;

export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { orderNumber } = await params;
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    throw new ApiError(400, `Orders that are already ${order.status.replace("_", " ")} can't be cancelled.`);
  }

  order.status = "cancelled";
  order.statusHistory.push({ status: "cancelled", at: new Date() });
  if (order.paymentStatus === "successful" && order.paymentMethod === "razorpay" && order.razorpayPaymentId) {
    try {
      await refundRazorpayPayment(order.razorpayPaymentId, order.total);
      order.paymentStatus = "refunded";
    } catch (err) {
      // Refund can be retried from the Razorpay dashboard; don't block cancellation on gateway failure.
      console.error(`Razorpay refund failed for order ${order.orderNumber}:`, err);
    }
  } else if (order.paymentStatus === "successful") {
    order.paymentStatus = "refunded";
  }
  await order.save();

  // Restock cancelled items.
  for (const item of order.items) {
    await adjustStock(item.productSlug, item.quantity, "cancellation", `Order ${order.orderNumber} cancelled`);
  }

  return jsonOk({ order: serializeOrder(order) });
});
