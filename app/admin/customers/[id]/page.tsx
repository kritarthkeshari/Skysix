"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import { Order } from "@/lib/orders";

interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  mobile: string;
  status: string;
  registrationDate: string;
  addresses: { name: string; city: string; state: string }[];
}

export default function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  async function load() {
    const data = await apiFetch<{ customer: CustomerDetail; orders: Order[] }>(`/api/admin/customers/${id}`);
    setCustomer(data.customer);
    setOrders(data.orders);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by id */
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function toggleStatus() {
    if (!customer) return;
    await apiFetch(`/api/admin/customers/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: customer.status === "active" ? "disabled" : "active" }),
    });
    load();
  }

  if (!customer) return <p className="text-gray-400">Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-1">{customer.name}</h1>
      <p className="text-sm text-gray-400 mb-6">
        {customer.email} · {customer.mobile || "No phone on file"}
      </p>

      <button
        type="button"
        onClick={toggleStatus}
        className={`mb-6 text-xs font-medium px-3 py-1.5 rounded-full ${customer.status === "active" ? "text-red-500 bg-red-50" : "text-[#10b981] bg-green-50"}`}
      >
        {customer.status === "active" ? "Disable Account" : "Activate Account"}
      </button>

      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <h2 className="text-lg font-medium text-gray-800 mb-3">Addresses</h2>
        {customer.addresses.length === 0 ? (
          <p className="text-sm text-gray-400">No saved addresses.</p>
        ) : (
          <div className="flex flex-col gap-2">
            {customer.addresses.map((a, i) => (
              <p key={i} className="text-sm text-gray-600">
                {a.name} — {a.city}, {a.state}
              </p>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-medium text-gray-800">Orders</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Order</th>
              <th className="px-6 py-3 font-medium">Status</th>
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
                <td className="px-6 py-3 capitalize text-gray-600">{o.status.replace("_", " ")}</td>
                <td className="px-6 py-3 text-right font-medium text-gray-800">{formatPrice(o.total)}</td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-400">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
