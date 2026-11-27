import { OrderDoc } from "@/lib/server/models/Order";
import { refundCashfreePayment } from "@/lib/server/cashfree";

/**
 * Refunds (part of) a paid order and records the outcome on the doc. Does NOT call `.save()` — the
 * caller saves (so it can bundle this with its own status changes in one write).
 *
 * `amount` (rupees) is optional: omit it for a FULL refund of whatever is still refundable. It is
 * clamped to the remaining refundable amount (order total minus what's already been refunded), so
 * callers can't over-refund. Pre-dispatch cancellation and approved returns call it with no amount
 * (full); the admin manual-refund endpoint passes an explicit amount for full or partial control.
 *
 * Cashfree refunds are attempted via the gateway. A failure is persisted as `refundStatus:
 * "failed"` with the error message and the paymentStatus is LEFT unchanged, so the money still
 * owed stays visible to admins and can be retried — not silently swallowed. A refund that only
 * covers part of the total lands the order in `partially_refunded`; a full one in `refunded`.
 *
 * COD orders (and any order without a gateway order id) just record the refund, since there is no
 * gateway settlement to perform.
 *
 * Returns true if a refund was attempted (gateway call made or COD recorded), false if there was
 * nothing refundable.
 */
export async function applyOrderRefund(order: OrderDoc, amount?: number): Promise<boolean> {
  if (order.paymentStatus !== "successful" && order.paymentStatus !== "partially_refunded") return false;

  const alreadyRefunded = order.refundAmount ?? 0;
  const remaining = Math.round((order.total - alreadyRefunded) * 100) / 100;
  if (remaining <= 0) return false;
  const refundAmount = amount == null ? remaining : Math.min(Math.max(0, amount), remaining);
  if (refundAmount <= 0) return false;

  const settle = (settledAmount: number) => {
    order.refundAmount = Math.round((alreadyRefunded + settledAmount) * 100) / 100;
    order.refundedAt = new Date();
    order.paymentStatus = order.refundAmount >= order.total ? "refunded" : "partially_refunded";
  };

  if (order.paymentMethod === "cashfree" && order.cashfreeOrderId) {
    try {
      // Unique refund id per attempt; Cashfree requires it to be unique.
      const refundRef = `RF-${order.orderNumber}-${Date.now().toString(36).toUpperCase()}`;
      const refund = await refundCashfreePayment(order.cashfreeOrderId, refundAmount, refundRef);
      const status = (refund.refund_status ?? "").toUpperCase();
      order.refundId = refund.refund_id || refundRef;
      // "processed" when Cashfree settles instantly; otherwise "pending", reconciled later by the
      // REFUND_STATUS webhook. CANCELLED is treated as a failure.
      order.refundStatus = status === "SUCCESS" ? "processed" : status === "CANCELLED" ? "failed" : "pending";
      order.refundError = undefined;
      settle(Number(refund.refund_amount ?? refundAmount));
    } catch (err) {
      order.refundStatus = "failed";
      order.refundError = err instanceof Error ? err.message : String(err);
      console.error(`Cashfree refund failed for order ${order.orderNumber}:`, err);
      // Deliberately leave paymentStatus unchanged so the owed refund is not hidden.
    }
  } else {
    order.refundStatus = "processed";
    order.refundError = undefined;
    settle(refundAmount);
  }
  return true;
}
