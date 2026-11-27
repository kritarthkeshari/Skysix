"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { Order, getOrderByNumber } from "@/lib/orders";
import OrderPanel from "@/components/support/OrderPanel";

export default function OrderTracker() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") ?? "";
  const [orderIdInput, setOrderIdInput] = useState(initialOrder);
  const [result, setResult] = useState<Order | null | undefined>(undefined);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function runSearch(orderNumber: string) {
    if (!orderNumber.trim()) return;
    setLoading(true);
    const found = await getOrderByNumber(orderNumber.trim());
    setResult(found);
    setSearched(true);
    setLoading(false);
  }

  // Deep link: /support?order=SKX-... auto-loads that order instead of only pre-filling the box.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot fetch for the deep-linked order
    if (initialOrder.trim()) runSearch(initialOrder);
  }, [initialOrder]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(orderIdInput);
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
        <div className="mt-6">
          <OrderPanel order={result} onOrderChange={setResult} />
        </div>
      )}
    </div>
  );
}
