"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Truck, RefreshCw, X } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import {
  Order,
  ORDER_STAGE_FLOW,
  SHIPMENT_STATUS_LABELS,
  invoiceUrl,
  createShipment,
  syncShipmentTracking,
  cancelShipment,
  refundOrder,
  isDispatched,
} from "@/lib/orders";
import { ApiRequestError } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import FallbackImage from "@/components/shared/FallbackImage";

const SHIPMENT_STATUS_COLORS: Record<string, string> = {
  delivered: "text-[#10b981] bg-green-50",
  out_for_delivery: "text-[#1b5cb8] bg-blue-50",
  in_transit: "text-[#1b5cb8] bg-blue-50",
  cancelled: "text-red-500 bg-red-50",
  rto: "text-amber-600 bg-amber-50",
  failed: "text-red-500 bg-red-50",
};

const PAYMENT_STATUSES = ["pending", "successful", "failed", "refunded", "partially_refunded"];

export default function OrderDetailClient({ order: initialOrder }: { order: Order }) {
  const [order, setOrder] = useState(initialOrder);
  const [saving, setSaving] = useState(false);
  const [shipAction, setShipAction] = useState<"create" | "sync" | "cancel" | null>(null);
  const [shipError, setShipError] = useState<string | null>(null);
  const [refundAmount, setRefundAmount] = useState("");
  const [refunding, setRefunding] = useState(false);
  const [refundError, setRefundError] = useState<string | null>(null);

  const alreadyRefunded = order.refundAmount ?? 0;
  const refundable = Math.round((order.total - alreadyRefunded) * 100) / 100;
  const canRefund =
    (order.paymentStatus === "successful" || order.paymentStatus === "partially_refunded") && refundable > 0;

  async function handleRefund() {
    const amt = refundAmount.trim() ? Number(refundAmount) : undefined;
    if (amt !== undefined && (!isFinite(amt) || amt <= 0)) {
      setRefundError("Enter a valid amount, or leave blank for a full refund.");
      return;
    }
    if (!confirm(amt ? `Refund ${formatPrice(amt)} for this order?` : `Refund the full ${formatPrice(refundable)}?`)) {
      return;
    }
    setRefunding(true);
    setRefundError(null);
    try {
      setOrder(await refundOrder(order.orderNumber, amt));
      setRefundAmount("");
    } catch (err) {
      setRefundError(err instanceof ApiRequestError ? err.message : "Couldn't process the refund.");
    } finally {
      setRefunding(false);
    }
  }

  async function runShipAction(action: "create" | "sync" | "cancel") {
    if (action === "cancel" && !confirm("Cancel the carrier shipment for this order?")) return;
    setShipAction(action);
    setShipError(null);
    try {
      const fn = action === "create" ? createShipment : action === "sync" ? syncShipmentTracking : cancelShipment;
      setOrder(await fn(order.orderNumber));
    } catch (err) {
      setShipError(err instanceof ApiRequestError ? err.message : "Shipping action failed.");
    } finally {
      setShipAction(null);
    }
  }

  async function updateStatus(status: string) {
    setSaving(true);
    const data = await apiFetch<{ order: Order }>(`/api/orders/${order.orderNumber}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    setOrder(data.order);
    setSaving(false);
  }

  async function updatePaymentStatus(paymentStatus: string) {
    setSaving(true);
    const data = await apiFetch<{ order: Order }>(`/api/orders/${order.orderNumber}`, {
      method: "PATCH",
      body: JSON.stringify({ paymentStatus }),
    });
    setOrder(data.order);
    setSaving(false);
  }

  async function decideRequest(decision: "approved" | "rejected") {
    setSaving(true);
    const data = await apiFetch<{ order: Order }>(`/api/orders/${order.orderNumber}/return-replacement`, {
      method: "PATCH",
      body: JSON.stringify({ decision }),
    });
    setOrder(data.order);
    setSaving(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-2xl font-medium text-gray-800 font-mono">{order.orderNumber}</h1>
        <Link
          href={invoiceUrl(order.orderNumber)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
        >
          <FileText size={15} strokeWidth={1.75} />
          Invoice
        </Link>
      </div>
      <p className="text-sm text-gray-400 mb-6">Placed {new Date(order.placedAt).toLocaleString("en-IN")}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Items</h2>
            <div className="flex flex-col divide-y divide-gray-50">
              {order.items.map((item, i) => (
                <div key={i} className="py-3 flex items-center gap-3">
                  <FallbackImage
                    src={item.image}
                    alt=""
                    className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">
                      Qty {item.quantity} ·{" "}
                      {Object.entries(item.selectedVariants)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(", ")}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-gray-800 shrink-0">{formatPrice(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 mt-4 pt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#10b981]">
                  <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
                  <span>&minus;{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500">
                <span>Delivery</span>
                <span>{order.deliveryFee === 0 ? "Free" : formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-gray-800 font-semibold text-base pt-2 border-t border-gray-50">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Shipping Address</h2>
            <p className="text-sm text-gray-700">
              {order.address.name} · {order.address.mobile}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {order.address.house}, {order.address.street}, {order.address.city}, {order.address.state}{" "}
              {order.address.pinCode}, {order.address.country}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4 flex items-center gap-2">
              <Truck size={18} strokeWidth={1.75} /> Shipping
            </h2>

            {order.shipment ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">Status</span>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${SHIPMENT_STATUS_COLORS[order.shipment.status] ?? "text-gray-600 bg-gray-100"}`}
                  >
                    {SHIPMENT_STATUS_LABELS[order.shipment.status] ?? order.shipment.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-xs text-gray-400">Courier</span>
                  <span className="text-gray-700">{order.shipment.courierName ?? "—"}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-xs text-gray-400">AWB</span>
                  <span className="font-mono text-gray-700">{order.shipment.awb ?? "Pending"}</span>
                </div>
                <div className="flex flex-wrap gap-3 pt-1">
                  {order.shipment.labelUrl && (
                    <a
                      href={order.shipment.labelUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
                    >
                      <FileText size={14} strokeWidth={1.75} /> Label
                    </a>
                  )}
                  {order.shipment.trackingUrl && (
                    <a
                      href={order.shipment.trackingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
                    >
                      <Truck size={14} strokeWidth={1.75} /> Track
                    </a>
                  )}
                </div>
                {order.shipment.error && <p className="text-xs text-red-500">{order.shipment.error}</p>}
                {order.shipment.status !== "cancelled" && order.shipment.status !== "delivered" && (
                  <div className="flex gap-2 pt-2 border-t border-gray-50">
                    {order.shipment.awb && (
                      <button
                        type="button"
                        disabled={shipAction !== null}
                        onClick={() => runShipAction("sync")}
                        className="inline-flex items-center gap-1.5 text-xs font-medium bg-gray-50 text-gray-700 px-3 py-1.5 rounded-full disabled:opacity-60"
                      >
                        <RefreshCw size={13} strokeWidth={1.75} />
                        {shipAction === "sync" ? "Syncing..." : "Sync tracking"}
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={shipAction !== null}
                      onClick={() => runShipAction("cancel")}
                      className="inline-flex items-center gap-1.5 text-xs font-medium bg-red-50 text-red-500 px-3 py-1.5 rounded-full disabled:opacity-60"
                    >
                      <X size={13} strokeWidth={1.75} />
                      {shipAction === "cancel" ? "Cancelling..." : "Cancel shipment"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-gray-500">
                  No shipment yet. Create one to generate a tracking number and label with the carrier.
                </p>
                <button
                  type="button"
                  disabled={shipAction !== null}
                  onClick={() => runShipAction("create")}
                  className="inline-flex items-center justify-center gap-2 bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
                >
                  <Truck size={15} strokeWidth={1.75} />
                  {shipAction === "create" ? "Creating shipment..." : "Create Shipment"}
                </button>
              </div>
            )}
            {shipError && <p className="mt-3 text-xs text-red-500">{shipError}</p>}
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Order Status</h2>
            <select
              value={order.status}
              disabled={saving}
              onChange={(e) => updateStatus(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30 capitalize"
            >
              {[...ORDER_STAGE_FLOW.map((s) => s.key), "cancelled", "returned"].map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Payment</h2>
            <p className="text-xs text-gray-400 mb-2">
              Method: <span className="uppercase font-medium text-gray-600">{order.paymentMethod}</span>
            </p>
            <select
              value={order.paymentStatus}
              disabled={saving}
              onChange={(e) => updatePaymentStatus(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30 capitalize"
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>

            {order.refundStatus && order.refundStatus !== "none" && (
              <p className="mt-3 text-xs text-gray-500">
                Refund:{" "}
                <span
                  className={`font-medium capitalize ${order.refundStatus === "failed" ? "text-red-500" : order.refundStatus === "processed" ? "text-[#10b981]" : "text-amber-600"}`}
                >
                  {order.refundStatus}
                </span>
                {order.refundAmount != null && ` · ${formatPrice(order.refundAmount)}`}
                {order.refundError && <span className="block text-red-500 mt-0.5">{order.refundError}</span>}
              </p>
            )}

            {canRefund && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs font-medium text-gray-500 mb-2">
                  Issue refund
                  <span className="font-normal text-gray-400">
                    {" "}
                    · {formatPrice(refundable)} refundable
                    {isDispatched(order) ? " · order dispatched" : ""}
                  </span>
                </p>
                <div className="flex items-stretch gap-2">
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    placeholder={`Full (${formatPrice(refundable)})`}
                    className="flex-1 min-w-0 bg-gray-50 border border-gray-100 rounded-xl px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
                  />
                  <button
                    type="button"
                    disabled={refunding}
                    onClick={handleRefund}
                    className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors shrink-0"
                  >
                    {refunding ? "Refunding…" : "Refund"}
                  </button>
                </div>
                <p className="mt-2 text-[11px] text-gray-400">
                  Leave blank for a full refund. Pre-dispatch cancellations refund automatically.
                </p>
                {refundError && <p className="mt-2 text-xs text-red-500">{refundError}</p>}
              </div>
            )}
          </div>

          {order.postDeliveryRequestStatus !== "none" && (
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-medium text-gray-800 mb-3 capitalize">
                {order.postDeliveryRequestType} Request
              </h2>
              <p className="text-sm text-gray-600 mb-3">{order.postDeliveryRequestReason}</p>
              {order.postDeliveryRequestStatus === "requested" ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => decideRequest("approved")}
                    className="text-xs font-medium bg-green-50 text-[#10b981] px-3 py-1.5 rounded-full"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => decideRequest("rejected")}
                    className="text-xs font-medium bg-red-50 text-red-500 px-3 py-1.5 rounded-full"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${order.postDeliveryRequestStatus === "approved" ? "text-[#10b981] bg-green-50" : "text-red-500 bg-red-50"}`}
                >
                  {order.postDeliveryRequestStatus}
                </span>
              )}
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-3">Status History</h2>
            <div className="flex flex-col gap-2">
              {order.statusHistory.map((h, i) => (
                <div key={i} className="flex justify-between text-xs text-gray-500">
                  <span className="capitalize">{h.status.replace("_", " ")}</span>
                  <span>{new Date(h.at).toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
