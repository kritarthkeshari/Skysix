import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { notifyOrderRefund, notifyOrderStatusChange } from "@/lib/server/order-notify";
import { verifyCashfreeWebhookSignature } from "@/lib/server/cashfree";

/**
 * Server-to-server payment reconciliation from Cashfree.
 *
 * The browser only tells us the checkout modal closed; if the customer loses connection or closes
 * the tab after paying, the verify call never runs and the order would otherwise stay "pending"
 * even though it was paid. This webhook is the reliable path — Cashfree delivers PAYMENT_SUCCESS /
 * PAYMENT_FAILED / PAYMENT_USER_DROPPED / REFUND_STATUS regardless of the browser.
 *
 * Configure it in the Cashfree dashboard (Developers → Webhooks) pointing at
 * `<SITE_URL>/api/payments/cashfree/webhook`. The signature is verified over the EXACT raw bytes
 * (read with request.text()) using the merchant secret key — Cashfree has no separate webhook
 * secret. Every branch is idempotent so Cashfree's retries are safe.
 */

interface WebhookPayload {
  type?: string;
  data?: {
    order?: { order_id?: string; order_amount?: number };
    payment?: { cf_payment_id?: string | number; payment_status?: string; payment_amount?: number };
    refund?: {
      cf_refund_id?: string | number;
      refund_id?: string;
      refund_status?: string;
      refund_amount?: number;
      order_id?: string;
    };
  };
}

export const POST = withApiHandler(async (request: Request) => {
  const signature = request.headers.get("x-webhook-signature") ?? "";
  const timestamp = request.headers.get("x-webhook-timestamp") ?? "";
  const rawBody = await request.text();

  if (!verifyCashfreeWebhookSignature(rawBody, signature, timestamp)) {
    throw new ApiError(401, "Invalid webhook signature.");
  }

  let event: WebhookPayload;
  try {
    event = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    throw new ApiError(400, "Webhook body must be valid JSON.");
  }

  await connectDB();

  const type = event.type ?? "";
  const orderId = event.data?.order?.order_id ?? event.data?.refund?.order_id;

  if (type === "PAYMENT_SUCCESS_WEBHOOK") {
    if (!orderId) return jsonOk({ received: true });
    const order = await Order.findOne({ cashfreeOrderId: orderId });
    // Don't resurrect a cancelled/returned order from a late success — an admin refunds that.
    if (order && order.paymentStatus !== "successful" && order.status !== "cancelled" && order.status !== "returned") {
      order.paymentStatus = "successful";
      if (event.data?.payment?.cf_payment_id != null) order.cfPaymentId = String(event.data.payment.cf_payment_id);
      order.amountPaid = Number(event.data?.payment?.payment_amount ?? event.data?.order?.order_amount ?? order.total);
      let confirmed = false;
      if (order.status === "placed") {
        order.status = "confirmed";
        order.statusHistory.push({ status: "confirmed", at: new Date() });
        confirmed = true;
      }
      await order.save();
      if (confirmed) await notifyOrderStatusChange(order);
    }
    return jsonOk({ received: true });
  }

  if (type === "PAYMENT_FAILED_WEBHOOK" || type === "PAYMENT_USER_DROPPED_WEBHOOK") {
    if (!orderId) return jsonOk({ received: true });
    const order = await Order.findOne({ cashfreeOrderId: orderId });
    if (order && order.paymentStatus === "pending") {
      order.paymentStatus = "failed";
      await order.save();
    }
    return jsonOk({ received: true });
  }

  if (type === "REFUND_STATUS_WEBHOOK") {
    const refund = event.data?.refund;
    if (!refund?.order_id) return jsonOk({ received: true });
    const order = await Order.findOne({ cashfreeOrderId: refund.order_id });
    if (order) {
      const wasPending = order.refundStatus === "pending";
      const status = (refund.refund_status ?? "").toUpperCase();
      if (status === "SUCCESS") {
        order.refundStatus = "processed";
        order.refundId = refund.refund_id ?? order.refundId;
        // This event confirms a refund we already recorded (and summed, for partials) when it was
        // initiated — keep that cumulative amount rather than overwriting it with one refund's value.
        order.refundAmount = order.refundAmount ?? Number(refund.refund_amount ?? order.total);
        order.refundedAt = new Date();
        order.refundError = undefined;
        order.paymentStatus =
          order.refundAmount && order.refundAmount < order.total ? "partially_refunded" : "refunded";
      } else if (status === "CANCELLED" || status === "FAILED") {
        order.refundStatus = "failed";
        order.refundError = `Cashfree reported refund ${status}.`;
      }
      await order.save();
      // Confirm a refund that was still pending when initiated. Cancelled/returned orders already
      // conveyed the refund in their status email, so don't double up there.
      if (status === "SUCCESS" && wasPending && order.status !== "cancelled" && order.status !== "returned") {
        await notifyOrderRefund(order);
      }
    }
    return jsonOk({ received: true });
  }

  // Acknowledge unhandled event types so Cashfree stops retrying them.
  return jsonOk({ received: true });
});
