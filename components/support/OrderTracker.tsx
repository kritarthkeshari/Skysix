"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, PackageSearch, XCircle, FileText } from "lucide-react";
import {
  Order,
  getOrderByNumber,
  getOrderStages,
  cancelOrder,
  requestReturnOrReplacement,
  invoiceUrl,
} from "@/lib/orders";
import { ApiRequestError } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import OrderWarrantySection from "@/components/support/WarrantyClaims";

const CANCELLABLE_STATUSES = ["placed", "confirmed", "processing"];

export default function OrderTracker() {
  const searchParams = useSearchParams();
  const [orderIdInput, setOrderIdInput] = useState(searchParams.get("order") ?? "");
  const [result, setResult] = useState<Order | null | undefined>(undefined);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [requestType, setRequestType] = useState<"return" | "replacement" | null>(null);
  const [requestReason, setRequestReason] = useState("");
  const [submittingRequest, setSubmittingRequest] = useState(false);

  async function runSearch(orderNumber: string) {
    if (!orderNumber.trim()) return;
    setLoading(true);
    setActionError(null);
    const found = await getOrderByNumber(orderNumber.trim());
    setResult(found);
    setSearched(true);
    setLoading(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(orderIdInput);
  }

  async function handleCancel() {
    if (!result || !confirm("Cancel this order? This can't be undone.")) return;
    setCancelling(true);
    setActionError(null);
    try {
      setResult(await cancelOrder(result.orderNumber));
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : "Couldn't cancel this order.");
    } finally {
      setCancelling(false);
    }
  }

  async function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!result || !requestType) return;
    setSubmittingRequest(true);
    setActionError(null);
    try {
      setResult(await requestReturnOrReplacement(result.orderNumber, requestType, requestReason));
      setRequestType(null);
      setRequestReason("");
    } catch (err) {
      setActionError(err instanceof ApiRequestError ? err.message : "Couldn't submit that request.");
    } finally {
      setSubmittingRequest(false);
    }
  }

  const isCancelled = result?.status === "cancelled" || result?.status === "returned";
  const canCancel = result && CANCELLABLE_STATUSES.includes(result.status);
  const canRequestReturnOrReplacement =
    result && result.status === "delivered" && result.postDeliveryRequestStatus === "none";

  return (
    <div className="mt-auto">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <label className="flex-1">
          <span className="sr-only">Order ID</span>
          <input
            type="text"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            placeholder="e.g. SKX-M4X2P1-8H3"
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap"
        >
          {loading ? "Searching..." : "Track Order"}
        </button>
      </form>

      {searched && !loading && result === undefined && (
        <div className="mt-6 flex items-start gap-3 bg-amber-50 text-amber-700 rounded-2xl px-5 py-4">
          <PackageSearch size={20} className="shrink-0 mt-0.5" strokeWidth={1.75} />
          <p className="text-sm">
            No order found with that ID, or it doesn&apos;t belong to your account. Double check the order reference
            from your confirmation email.
          </p>
        </div>
      )}

      {result && (
        <div className="mt-6 bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <span className="text-gray-800 font-mono font-medium">{result.orderNumber}</span>
            <span className="text-gray-800 font-medium">{formatPrice(result.total)}</span>
          </div>

          {isCancelled ? (
            <div className="flex items-center gap-3 text-red-500">
              <XCircle size={20} strokeWidth={2} />
              <span className="text-sm font-medium capitalize">Order {result.status.replace("_", " ")}</span>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {getOrderStages(result).map((stage, i, arr) => (
                <div key={stage.label} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    {stage.completed ? (
                      <CheckCircle2 size={18} className="text-[#10b981]" strokeWidth={2} />
                    ) : (
                      <Circle size={18} className="text-gray-300" strokeWidth={2} />
                    )}
                    {i < arr.length - 1 && (
                      <div className={`w-px h-6 mt-1 ${stage.completed ? "bg-[#10b981]" : "bg-gray-200"}`} />
                    )}
                  </div>
                  <span className={`text-sm ${stage.completed ? "text-gray-800 font-medium" : "text-gray-400"}`}>
                    {stage.label}
                  </span>
                </div>
              ))}
            </div>
          )}

          {result.postDeliveryRequestStatus !== "none" && (
            <p className="mt-4 text-xs font-medium text-amber-600 bg-amber-50 rounded-lg px-3 py-2 capitalize">
              {result.postDeliveryRequestType} {result.postDeliveryRequestStatus}
            </p>
          )}

          {actionError && <p className="mt-4 text-sm text-red-500">{actionError}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={invoiceUrl(result.orderNumber)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              <FileText size={15} strokeWidth={1.75} />
              Download Invoice
            </Link>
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

          {result.status === "delivered" && <OrderWarrantySection order={result} />}
        </div>
      )}
    </div>
  );
}
