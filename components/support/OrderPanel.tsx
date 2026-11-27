"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, XCircle, FileText, Truck, CalendarClock, MapPin, RefreshCw } from "lucide-react";
import {
  Order,
  getOrderByNumber,
  getOrderStages,
  cancelOrder,
  requestReturnOrReplacement,
  invoiceUrl,
  SHIPMENT_STATUS_LABELS,
  type ShipmentStatus,
} from "@/lib/orders";
import { ApiRequestError } from "@/lib/api/client";
import { formatPrice, formatDate, formatDateTime } from "@/lib/format";
import { retryOrderPayment, verifyCashfreePayment } from "@/lib/api/checkout";
import { openCashfreeCheckout } from "@/lib/payment";
import OrderWarrantySection from "@/components/support/WarrantyClaims";

const CANCELLABLE_STATUSES = ["placed", "confirmed", "processing"];

/**
 * The full view of a single order: status timeline, shipment/tracking, and the customer actions
 * (complete payment, cancel, return/replacement, invoice, warranty). Shared by the order-tracking
 * search on /support and the dedicated /orders/[orderNumber] page. `onOrderChange` bubbles an
 * updated order back to the parent after any action.
 */
export default function OrderPanel({ order, onOrderChange }: { order: Order; onOrderChange: (order: Order) => void }) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [requestType, setRequestType] = useState<"return" | "replacement" | null>(null);
  const [requestReason, setRequestReason] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Terminal orders never change again, so there's nothing to poll for.
  const isTerminal = ["delivered", "cancelled", "returned"].includes(order.status);

  // Pull the latest order from the server (manual button + background poll).
  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const fresh = await getOrderByNumber(order.orderNumber);
      if (fresh) onOrderChange(fresh);
    } catch {
      // Transient network error — the next poll (or the customer) will retry.
    } finally {
      setRefreshing(false);
    }
  }, [order.orderNumber, onOrderChange]);

  // Auto-refresh every 45s while the order is live and the tab is visible, and the moment the
  // customer returns to the tab — so status/tracking appear without a manual reload. Pauses when
  // the tab is hidden (no wasted requests) and stops entirely once the order is terminal.
  useEffect(() => {
    if (isTerminal) return;
    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = window.setInterval(tick, 45_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [isTerminal, refresh]);

  async function handleCancel() {
    if (!confirm("Cancel this order? This can't be undone.")) return;
    setCancelling(true);
    setActionError(null);
    try {
      onOrderChange(await cancelOrder(order.orderNumber));
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : "Couldn't cancel this order.");
    } finally {
      setCancelling(false);
    }
  }

  async function handleRetryPayment() {
    setRetrying(true);
    setActionError(null);
    try {
      const { order: pending, paymentSessionId, paymentMode } = await retryOrderPayment(order.orderNumber);
      if (!paymentSessionId || !paymentMode) throw new Error("Payment couldn't be started. Please try again.");
      await openCashfreeCheckout({ paymentSessionId, mode: paymentMode });
      const { order: verified } = await verifyCashfreePayment({ orderNumber: pending.orderNumber });
      onOrderChange(verified);
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : "Couldn't complete the payment.");
    } finally {
      setRetrying(false);
    }
  }

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!requestType) return;
    setSubmittingRequest(true);
    setActionError(null);
    try {
      onOrderChange(await requestReturnOrReplacement(order.orderNumber, requestType, requestReason));
      setRequestType(null);
      setRequestReason("");
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : "Couldn't submit that request.");
    } finally {
      setSubmittingRequest(false);
    }
  }

  const isCancelled = order.status === "cancelled" || order.status === "returned";
  const canCancel = CANCELLABLE_STATUSES.includes(order.status);
  const canRequestReturnOrReplacement = order.status === "delivered" && order.postDeliveryRequestStatus === "none";
  const canRetryPayment =
    order.paymentMethod === "cashfree" &&
    order.status === "placed" &&
    (order.paymentStatus === "pending" || order.paymentStatus === "failed");

  const deliveredAt = order.statusHistory.find((h) => h.status === "delivered")?.at;
  const showEstimate = order.estimatedDeliveryAt && !["delivered", "cancelled", "returned"].includes(order.status);
  const trackingEvents = [...(order.shipment?.trackingHistory ?? [])].reverse();

  return (
    <div className="bg-gray-50 rounded-2xl p-6">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Order</p>
          <p className="mt-0.5 font-mono font-semibold text-gray-900">{order.orderNumber}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400">Total</p>
            <p className="mt-0.5 font-semibold text-gray-900">{formatPrice(order.total)}</p>
          </div>
          {!isTerminal && (
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              title="Refresh status"
              aria-label="Refresh status"
              className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-white hover:text-[#1b5cb8] disabled:opacity-60 transition-colors"
            >
              <RefreshCw size={15} strokeWidth={1.75} className={refreshing ? "animate-spin" : ""} />
            </button>
          )}
        </div>
      </div>

      {deliveredAt ? (
        <div className="mb-6 flex items-center gap-2 bg-emerald-50 text-emerald-700 rounded-xl px-4 py-2.5 text-sm font-medium">
          <CalendarClock size={16} strokeWidth={1.75} /> Delivered on {formatDate(deliveredAt)}
        </div>
      ) : showEstimate ? (
        <div className="mb-6 flex items-center gap-2 bg-blue-50 text-[#1b5cb8] rounded-xl px-4 py-2.5 text-sm font-medium">
          <CalendarClock size={16} strokeWidth={1.75} /> Arriving by {formatDate(order.estimatedDeliveryAt!)}
        </div>
      ) : null}

      {canRetryPayment && (
        <p className="mb-4 text-xs font-medium text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
          Payment pending — complete it to confirm your order.
        </p>
      )}

      {isCancelled ? (
        <div className="flex items-center gap-3 text-red-500">
          <XCircle size={20} strokeWidth={2} />
          <span className="text-sm font-medium capitalize">Order {order.status.replace("_", " ")}</span>
        </div>
      ) : (
        <div className="flex flex-col">
          {getOrderStages(order).map((stage, i, arr) => {
            const isCurrent = stage.completed && (i === arr.length - 1 || !arr[i + 1].completed);
            return (
              <div key={stage.label} className="flex items-start gap-3.5">
                <div className="flex flex-col items-center self-stretch">
                  {stage.completed ? (
                    <CheckCircle2
                      size={18}
                      className={isCurrent ? "text-[#1b5cb8]" : "text-emerald-500"}
                      strokeWidth={2}
                    />
                  ) : (
                    <Circle size={18} className="text-gray-300" strokeWidth={2} />
                  )}
                  {i < arr.length - 1 && (
                    <div
                      className={`w-px flex-1 min-h-[1.5rem] my-1 ${stage.completed ? "bg-emerald-200" : "bg-gray-200"}`}
                    />
                  )}
                </div>
                <div className="flex flex-1 items-baseline justify-between gap-2 pb-1">
                  <span
                    className={`text-sm ${
                      stage.completed
                        ? isCurrent
                          ? "text-[#1b5cb8] font-semibold"
                          : "text-gray-800 font-medium"
                        : "text-gray-400"
                    }`}
                  >
                    {stage.label}
                  </span>
                  {stage.completed && stage.at && (
                    <span className="shrink-0 text-xs text-gray-400">{formatDate(stage.at)}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {order.shipment && order.shipment.status !== "cancelled" && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-gray-50 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-[#1b5cb8]">
                <Truck size={16} strokeWidth={1.75} />
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {SHIPMENT_STATUS_LABELS[order.shipment.status] ?? order.shipment.status}
                </p>
                {order.shipment.courierName && (
                  <p className="text-xs text-gray-400">via {order.shipment.courierName}</p>
                )}
              </div>
            </div>
            {order.shipment.awb && (
              <span className="shrink-0 rounded-full bg-gray-50 px-2.5 py-1 font-mono text-[11px] text-gray-500">
                {order.shipment.awb}
              </span>
            )}
          </div>

          <div className="px-4 py-4">
            {order.shipment.trackingUrl && (
              <a
                href={order.shipment.trackingUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
              >
                <Truck size={13} strokeWidth={1.75} /> Track with courier
              </a>
            )}

            {trackingEvents.length > 0 && (
              <div className={order.shipment.trackingUrl ? "mt-4" : ""}>
                <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-gray-400">Activity</p>
                <div className="flex flex-col">
                  {trackingEvents.map((event, i) => (
                    <div key={`${event.at}-${i}`} className="flex items-start gap-3">
                      <div className="flex flex-col items-center self-stretch">
                        <div
                          className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${
                            i === 0 ? "bg-[#1b5cb8] ring-4 ring-blue-50" : "bg-gray-300"
                          }`}
                        />
                        {i < trackingEvents.length - 1 && <div className="w-px flex-1 min-h-[1.75rem] bg-gray-100" />}
                      </div>
                      <div className="pb-3.5">
                        <p
                          className={`text-sm leading-tight ${i === 0 ? "font-medium text-gray-900" : "text-gray-500"}`}
                        >
                          {SHIPMENT_STATUS_LABELS[event.status as ShipmentStatus] ?? event.status}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                          {event.location && (
                            <>
                              <MapPin size={11} strokeWidth={1.75} /> {event.location} ·{" "}
                            </>
                          )}
                          {formatDateTime(event.at)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {order.postDeliveryRequestStatus !== "none" && (
        <p className="mt-4 text-xs font-medium text-amber-600 bg-amber-50 rounded-lg px-3 py-2 capitalize">
          {order.postDeliveryRequestType} {order.postDeliveryRequestStatus}
        </p>
      )}

      {actionError && <p className="mt-4 text-sm text-red-500">{actionError}</p>}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link
          href={invoiceUrl(order.orderNumber)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
        >
          <FileText size={15} strokeWidth={1.75} />
          Download Invoice
        </Link>
        {canRetryPayment && (
          <button
            type="button"
            onClick={handleRetryPayment}
            disabled={retrying}
            className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-full transition-colors"
          >
            {retrying ? "Opening payment..." : "Complete Payment"}
          </button>
        )}
        {canCancel && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelling}
            className="text-sm font-medium text-red-500 hover:text-red-600 disabled:opacity-60"
          >
            {cancelling ? "Cancelling..." : "Cancel Order"}
          </button>
        )}
        {canRequestReturnOrReplacement && !requestType && (
          <>
            <button
              type="button"
              onClick={() => setRequestType("return")}
              className="text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              Request Return
            </button>
            <button
              type="button"
              onClick={() => setRequestType("replacement")}
              className="text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              Request Replacement
            </button>
          </>
        )}
      </div>

      {requestType && (
        <form onSubmit={handleRequestSubmit} className="mt-4 flex flex-col gap-2">
          <p className="text-xs font-medium text-gray-500 capitalize">{requestType} request</p>
          <textarea
            required
            value={requestReason}
            onChange={(e) => setRequestReason(e.target.value)}
            placeholder="What's wrong with the item?"
            rows={2}
            className="bg-white border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
          />
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submittingRequest}
              className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-5 py-2 rounded-full transition-colors"
            >
              {submittingRequest ? "Submitting..." : "Submit Request"}
            </button>
            <button type="button" onClick={() => setRequestType(null)} className="text-sm text-gray-500">
              Cancel
            </button>
          </div>
        </form>
      )}

      {order.status === "delivered" && <OrderWarrantySection order={order} />}
    </div>
  );
}
