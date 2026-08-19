"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import Pagination from "@/components/admin/Pagination";

interface AdminOrder {
  id: string;
  orderNumber: string;
  email: string;
  status: string;
  paymentStatus: string;
  total: number;
  placedAt: string;
}

const STATUS_FILTERS = [
  "",
  "placed",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 20;

  async function load(pageArg: number) {
    const params = new URLSearchParams({ admin: "true", page: String(pageArg), pageSize: String(PAGE_SIZE) });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    if (amountMin) params.set("amountMin", amountMin);
    if (amountMax) params.set("amountMax", amountMax);
    const data = await apiFetch<{ orders: AdminOrder[]; total: number }>(`/api/orders?${params.toString()}`);
    setOrders(data.orders);
    setTotal(data.total);
  }

  // ponytail: skip mount-dedupe machinery, harmless double-fetch on first mount
  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by filters */
    setPage(1);
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, dateFrom, dateTo, amountMin, amountMax]);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by page */
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Orders</h1>

      <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order # or email"
            className="flex-1 bg-white border border-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="sm:w-48 bg-white border border-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s ? s.replace("_", " ") : "All statuses"}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex items-end gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-400 font-medium">From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-white border border-gray-100 rounded-full px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-400 font-medium">To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-white border border-gray-100 rounded-full px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
              />
            </div>
          </div>

          <div className="flex items-end gap-3 border-l border-gray-100 pl-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-400 font-medium">Min ₹</span>
              <input
                type="number"
                min={0}
                value={amountMin}
                onChange={(e) => setAmountMin(e.target.value)}
                className="w-24 bg-white border border-gray-100 rounded-full px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-400 font-medium">Max ₹</span>
              <input
                type="number"
                min={0}
                value={amountMax}
                onChange={(e) => setAmountMax(e.target.value)}
                className="w-24 bg-white border border-gray-100 rounded-full px-3 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
              />
            </div>
          </div>

          {(dateFrom || dateTo || amountMin || amountMax) && (
            <button
              type="button"
              onClick={() => {
                setDateFrom("");
                setDateTo("");
                setAmountMin("");
                setAmountMax("");
              }}
              className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-500 border border-gray-200 rounded-full px-3 py-1.5"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-6 py-3 font-medium">Customer</th>
              <th className="px-6 py-3 font-medium">Date</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Payment</th>
              <th className="px-6 py-3 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-3">
                  <Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[#1b5cb8] hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="px-6 py-3 text-gray-600">{o.email}</td>
                <td className="px-6 py-3 text-gray-500">{new Date(o.placedAt).toLocaleDateString("en-IN")}</td>
                <td className="px-6 py-3 capitalize text-gray-600">{o.status.replace("_", " ")}</td>
                <td className="px-6 py-3 capitalize text-gray-600">{o.paymentStatus}</td>
                <td className="px-6 py-3 text-right font-medium text-gray-800">{formatPrice(o.total)}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
    </div>
  );
}
