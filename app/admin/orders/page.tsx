"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";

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

  async function load() {
    const params = new URLSearchParams({ admin: "true", pageSize: "50" });
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    if (amountMin) params.set("amountMin", amountMin);
    if (amountMax) params.set("amountMax", amountMax);
    const data = await apiFetch<{ orders: AdminOrder[] }>(`/api/orders?${params.toString()}`);
    setOrders(data.orders);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by filters */
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, dateFrom, dateTo, amountMin, amountMax]);

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Orders</h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order # or email"
          className="flex-1 max-w-sm bg-white border border-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="bg-white border border-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s ? s.replace("_", " ") : "All statuses"}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <label className="flex items-center gap-2 text-xs text-gray-500">
          From
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-white border border-gray-100 rounded-full px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-500">
          To
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-white border border-gray-100 rounded-full px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-500">
          Min ₹
          <input
            type="number"
            min={0}
            value={amountMin}
            onChange={(e) => setAmountMin(e.target.value)}
            className="w-24 bg-white border border-gray-100 rounded-full px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          />
        </label>
        <label className="flex items-center gap-2 text-xs text-gray-500">
          Max ₹
          <input
            type="number"
            min={0}
            value={amountMax}
            onChange={(e) => setAmountMax(e.target.value)}
            className="w-24 bg-white border border-gray-100 rounded-full px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          />
        </label>
        {(dateFrom || dateTo || amountMin || amountMax) && (
          <button
            type="button"
            onClick={() => {
              setDateFrom("");
              setDateTo("");
              setAmountMin("");
              setAmountMax("");
            }}
            className="text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
          >
            Clear
          </button>
        )}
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
    </div>
  );
}
