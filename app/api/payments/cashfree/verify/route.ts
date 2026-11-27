import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { notifyOrderStatusChange } from "@/lib/server/order-notify";
import { fetchCashfreeOrder, fetchCashfreePayments } from "@/lib/server/cashfree";

const verifySchema = z.object({ orderNumber: z.string().min(1) });

/**
 * Confirms a Cashfree payment after checkout. The browser only tells us the modal closed (there's
 * no client-returned signature to trust), so we ask Cashfree for the real order status and only
 * accept PAID + a matching amount. Idempotent, and never marks an order that's still ACTIVE as
 * failed (the customer may still be paying / retry), so a dropped checkout stays retryable.
 */
export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const { orderNumber } = await parseBody(request, verifySchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (!order.cashfreeOrderId) throw new ApiError(400, "This order has no online payment to verify.");

  if (order.paymentStatus === "successful") {
    return jsonOk({ order: serializeOrder(order) });
  }
  if (order.status === "cancelled" || order.status === "returned") {
    throw new ApiError(409, "This order can no longer be paid for.");
  }

  const cf = await fetchCashfreeOrder(order.cashfreeOrderId);

  if (cf.order_status === "PAID") {
    if (Math.round(Number(cf.order_amount) * 100) !== Math.round(order.total * 100)) {
      order.paymentStatus = "failed";
      await order.save();
      throw new ApiError(400, "The amount paid doesn't match the order total.");
    }
    // Grab the successful payment's id for the records (best-effort).
    try {
      const payments = await fetchCashfreePayments(order.cashfreeOrderId);
      const paid = payments.find((p) => p.payment_status === "SUCCESS") ?? payments[0];
      if (paid) order.cfPaymentId = String(paid.cf_payment_id);
    } catch {
      /* non-fatal */
    }
    order.paymentStatus = "successful";
    order.amountPaid = order.total;
    let confirmed = false;
    if (order.status === "placed") {
      order.status = "confirmed";
      order.statusHistory.push({ status: "confirmed", at: new Date() });
      confirmed = true;
    }
    await order.save();
    if (confirmed) await notifyOrderStatusChange(order);
    return jsonOk({ order: serializeOrder(order) });
  }

  if (cf.order_status === "EXPIRED" || cf.order_status === "TERMINATED") {
    order.paymentStatus = "failed";
    await order.save();
    throw new ApiError(400, "This payment session has expired. Please retry the payment.");
  }

  // ACTIVE (or anything non-terminal): payment not completed yet — leave it pending and retryable.
  throw new ApiError(402, "Payment hasn't been completed yet. You can retry from your order.");
});
