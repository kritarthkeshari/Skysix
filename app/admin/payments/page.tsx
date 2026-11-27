"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";

interface Payment {
  paymentId: string;
  orderNumber: string;
  customerEmail: string;
  method: string;
  amount: number;
  status: string;
  refundStatus: string;
  refundAmount?: number;
  transactionDate: string;
}

const STATUS_COLORS: Record<string, string> = {
  successful: "text-[#10b981] bg-green-50",
  pending: "text-amber-500 bg-amber-50",
  failed: "text-red-500 bg-red-50",
  refunded: "text-gray-500 bg-gray-100",
  partially_refunded: "text-gray-500 bg-gray-100",
};

const REFUND_STATUS_COLORS: Record<string, string> = {
  processed: "text-[#10b981] bg-green-50",
  pending: "text-amber-500 bg-amber-50",
  failed: "text-red-500 bg-red-50",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  async function load() {
    const params = new URLSearchParams({ pageSize: "50" });
    if (search) params.set("search", search);
    if (status) params.set("paymentStatus", status);
    const data = await apiFetch<{ payments: Payment[] }>(`/api/admin/payments?${params.toString()}`);
    setPayments(data.payments);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by filters */
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status]);

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Payments</h1>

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
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="successful">Successful</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
          <option value="partially_refunded">Partially Refunded</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Payment ID</th>
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-6 py-3 font-medium">Customer</th>
              <th className="px-6 py-3 font-medium">Method</th>
              <th className="px-6 py-3 font-medium">Date</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Refund</th>
              <th className="px-6 py-3 font-medium text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.paymentId} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-3 font-mono text-xs text-gray-600">{p.paymentId}</td>
                <td className="px-6 py-3">
                  <Link href={`/admin/orders/${p.orderNumber}`} className="font-mono text-[#1b5cb8] hover:underline">
                    {p.orderNumber}
                  </Link>
                </td>
                <td className="px-6 py-3 text-gray-600">{p.customerEmail}</td>
                <td className="px-6 py-3 uppercase text-gray-600 text-xs font-medium">{p.method}</td>
                <td className="px-6 py-3 text-gray-500">{new Date(p.transactionDate).toLocaleDateString("en-IN")}</td>
                <td className="px-6 py-3">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[p.status] ?? "text-gray-500 bg-gray-100"}`}
                  >
                    {p.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-6 py-3">
                  {p.refundStatus && p.refundStatus !== "none" ? (
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${REFUND_STATUS_COLORS[p.refundStatus] ?? "text-gray-500 bg-gray-100"}`}
                    >
                      {p.refundStatus}
                    </span>
                  ) : (
                    <span className="text-gray-300 text-xs">—</span>
                  )}
                </td>
                <td className="px-6 py-3 text-right font-medium text-gray-800">{formatPrice(p.amount)}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  No payments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
