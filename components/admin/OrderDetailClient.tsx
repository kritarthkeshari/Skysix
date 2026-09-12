"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, ImageOff } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { Order, ORDER_STAGE_FLOW, invoiceUrl } from "@/lib/orders";
import { formatPrice } from "@/lib/format";

const PAYMENT_STATUSES = ["pending", "successful", "failed", "refunded", "partially_refunded"];

export default function OrderDetailClient({ order: initialOrder }: { order: Order }) {
  const [order, setOrder] = useState(initialOrder);
  const [saving, setSaving] = useState(false);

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
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded/local paths, not an optimizable known asset
                    <img
                      src={item.image}
                      alt=""
                      className="w-12 h-12 rounded-lg object-cover bg-gray-100 border border-gray-100 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 shrink-0 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300">
                      <ImageOff size={18} strokeWidth={1.5} />
                    </div>
                  )}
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
          {/* ponytail: Shiprocket integration deferred — client has no API credentials yet, not building against a stub */}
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
