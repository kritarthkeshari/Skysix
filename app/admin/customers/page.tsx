"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import Pagination from "@/components/admin/Pagination";

const PAGE_SIZE = 20;

interface Customer {
  id: string;
  name: string;
  email: string;
  mobile: string;
  registrationDate: string;
  totalOrders: number;
  totalSpending: number;
  status: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- reset to page 1 on search change */
    setPage(1);
  }, [search]);

  useEffect(() => {
    apiFetch<{ customers: Customer[]; total: number }>(
      `/api/admin/customers?search=${encodeURIComponent(search)}&page=${page}&pageSize=${PAGE_SIZE}`
    ).then((data) => {
      setCustomers(data.customers);
      setTotal(data.total);
    });
  }, [page, search]);

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Customers</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email"
        className="mb-4 w-full max-w-sm bg-white border border-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
      />

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Name</th>
              <th className="px-6 py-3 font-medium">Email</th>
              <th className="px-6 py-3 font-medium">Joined</th>
              <th className="px-6 py-3 font-medium">Orders</th>
              <th className="px-6 py-3 font-medium">Spent</th>
              <th className="px-6 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-3">
                  <Link href={`/admin/customers/${c.id}`} className="font-medium text-[#1b5cb8] hover:underline">
                    {c.name}
                  </Link>
                </td>
                <td className="px-6 py-3 text-gray-600">{c.email}</td>
                <td className="px-6 py-3 text-gray-500">{new Date(c.registrationDate).toLocaleDateString("en-IN")}</td>
                <td className="px-6 py-3 text-gray-600">{c.totalOrders}</td>
                <td className="px-6 py-3 text-gray-600">{formatPrice(c.totalSpending)}</td>
                <td className="px-6 py-3">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${c.status === "active" ? "text-[#10b981] bg-green-50" : "text-red-500 bg-red-50"}`}
                  >
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                  No customers found.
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
