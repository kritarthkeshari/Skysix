import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { cashfreeMode, createCashfreeOrder, isCashfreeConfigured, toCashfreePhone } from "@/lib/server/cashfree";

type Params = Promise<{ orderNumber: string }>;

/**
 * Re-initiates payment for an unpaid Cashfree order (dismissed checkout or a failed attempt),
 * fulfilling the "retry from Order History" promise. Creates a FRESH gateway order with a new
 * unique order_id — the previous session may have expired at Cashfree — and returns the new
 * payment_session_id for the client to re-open checkout.
 */
export const POST = withApiHandler(async (_request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { orderNumber } = await params;
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (order.paymentMethod !== "cashfree") throw new ApiError(400, "This order isn't an online payment.");
  if (order.paymentStatus === "successful") throw new ApiError(409, "This order has already been paid.");
  if (order.status !== "placed" || !["pending", "failed"].includes(order.paymentStatus)) {
    throw new ApiError(400, "This order can no longer be paid for. Please place a new order.");
  }
  if (!isCashfreeConfigured()) {
    throw new ApiError(503, "Online payment is temporarily unavailable. Please try again later.");
  }

  const cashfreeOrderId = `${order.orderNumber}-${Date.now().toString(36).toUpperCase()}`;
  const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");
  const cfOrder = await createCashfreeOrder({
    orderId: cashfreeOrderId,
    amount: order.total,
    customer: {
      id: order.user.toString(),
      name: order.address.name,
      email: order.email,
      phone: toCashfreePhone(order.address.mobile),
    },
    returnUrl: siteUrl ? `${siteUrl}/orders/${order.orderNumber}` : undefined,
    notifyUrl: siteUrl ? `${siteUrl}/api/payments/cashfree/webhook` : undefined,
  });

  order.cashfreeOrderId = cashfreeOrderId;
  order.cfOrderId = cfOrder.cf_order_id;
  order.paymentStatus = "pending";
  await order.save();

  return jsonOk({
    order: serializeOrder(order),
    paymentSessionId: cfOrder.payment_session_id,
    paymentMode: cashfreeMode(),
  });
});
