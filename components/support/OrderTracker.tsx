"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, PackageSearch } from "lucide-react";
import { Order, getOrder, getOrderStages } from "@/lib/orders";
import { formatPrice } from "@/lib/format";

export default function OrderTracker() {
  const searchParams = useSearchParams();
  const [orderIdInput, setOrderIdInput] = useState(searchParams.get("order") ?? "");
  const [result, setResult] = useState<Order | null | undefined>(() => {
    const initial = searchParams.get("order");
    return initial ? getOrder(initial) : undefined;
  });
  const [searched, setSearched] = useState(Boolean(searchParams.get("order")));
  const [now] = useState(() => Date.now());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResult(getOrder(orderIdInput));
    setSearched(true);
  }

  return (
    <div className="mt-auto">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <label className="flex-1">
          <span className="sr-only">Order ID</span>
          <input
            type="text"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            placeholder="e.g. SKY-4F8J2Q"
            className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </label>
        <button
          type="submit"
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap"
        >
          Track Order
        </button>
      </form>

      {searched && result === undefined && (
        <div className="mt-6 flex items-start gap-3 bg-amber-50 text-amber-700 rounded-2xl px-5 py-4">
          <PackageSearch size={20} className="shrink-0 mt-0.5" strokeWidth={1.75} />
          <p className="text-sm">
            No order found with that ID on this device. Orders placed through this demo checkout are
            tracked locally in your browser, so try the ID from your confirmation screen.
          </p>
        </div>
      )}

      {result && (
        <div className="mt-6 bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <span className="text-gray-800 font-mono font-medium">{result.orderId}</span>
            <span className="text-gray-800 font-medium">{formatPrice(result.total)}</span>
          </div>

          <div className="flex flex-col gap-4">
            {getOrderStages(result, now).map((stage, i, arr) => (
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
        </div>
      )}
    </div>
  );
}
