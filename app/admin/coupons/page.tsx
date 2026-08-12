"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";

interface Coupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  scopeType: "all" | "category" | "product";
  scopeValue?: string;
  minOrderAmount: number;
  startDate: string;
  expiryDate: string;
  usedCount: number;
  usageLimit?: number;
  status: string;
}

const CATEGORIES = ["Headphones", "Earbuds", "Accessories"];

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

const EMPTY = {
  code: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: 10,
  scopeType: "all" as "all" | "category" | "product",
  scopeValue: "",
  minOrderAmount: 0,
  maxDiscount: undefined as number | undefined,
  startDate: new Date().toISOString().slice(0, 10),
  expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  usageLimit: undefined as number | undefined,
  customerUsageLimit: 1,
};

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [products, setProducts] = useState<{ slug: string; name: string }[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const data = await apiFetch<{ coupons: Coupon[] }>("/api/coupons");
    setCoupons(data.coupons);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
    apiFetch<{ products: { slug: string; name: string }[] }>("/api/products?admin=true&pageSize=200").then((data) =>
      setProducts(data.products.map((p) => ({ slug: p.slug, name: p.name })))
    );
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const payload = { ...form, scopeValue: form.scopeType === "all" ? undefined : form.scopeValue };
      await apiFetch("/api/coupons", { method: "POST", body: JSON.stringify(payload) });
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't create this coupon.");
    }
  }

  async function toggleStatus(coupon: Coupon) {
    await apiFetch(`/api/coupons/${coupon.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: coupon.status === "active" ? "inactive" : "active" }),
    });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this coupon?")) return;
    await apiFetch(`/api/coupons/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-gray-800">Coupons</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} strokeWidth={2} />
          Add Coupon
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Code
            <input
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Discount Type
            <select
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value as "percentage" | "fixed" })}
              className={inputClass}
            >
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Discount Value
            <input
              required
              type="number"
              min={0}
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Applies To
            <select
              value={form.scopeType}
              onChange={(e) =>
                setForm({ ...form, scopeType: e.target.value as "all" | "category" | "product", scopeValue: "" })
              }
              className={inputClass}
            >
              <option value="all">Whole Order</option>
              <option value="category">Specific Category</option>
              <option value="product">Specific Product</option>
            </select>
          </label>

          {form.scopeType === "category" && (
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Category
              <select
                required
                value={form.scopeValue}
                onChange={(e) => setForm({ ...form, scopeValue: e.target.value })}
                className={inputClass}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          )}
          {form.scopeType === "product" && (
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Product
              <select
                required
                value={form.scopeValue}
                onChange={(e) => setForm({ ...form, scopeValue: e.target.value })}
                className={inputClass}
              >
                <option value="">Select a product</option>
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex flex-col text-sm font-medium text-gray-700">
            Min Order Amount
            <input
              type="number"
              min={0}
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Max Discount (for %)
            <input
              type="number"
              min={0}
              value={form.maxDiscount ?? ""}
              onChange={(e) => setForm({ ...form, maxDiscount: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Start Date
            <input
              required
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Expiry Date
            <input
              required
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Usage Limit (total)
            <input
              type="number"
              min={1}
              value={form.usageLimit ?? ""}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Per-Customer Limit
            <input
              type="number"
              min={1}
              value={form.customerUsageLimit}
              onChange={(e) => setForm({ ...form, customerUsageLimit: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
          <div className="md:col-span-4 flex items-center gap-3">
            <button
              type="submit"
              className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
            >
              Create Coupon
            </button>
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Code</th>
              <th className="px-6 py-3 font-medium">Discount</th>
              <th className="px-6 py-3 font-medium">Applies To</th>
              <th className="px-6 py-3 font-medium">Min Order</th>
              <th className="px-6 py-3 font-medium">Valid</th>
              <th className="px-6 py-3 font-medium">Used</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-t border-gray-50 hover:bg-gray-50">
                <td className="px-6 py-3 font-mono font-medium text-gray-800">{c.code}</td>
                <td className="px-6 py-3 text-gray-600">
                  {c.discountType === "percentage" ? `${c.discountValue}%` : formatPrice(c.discountValue)}
                </td>
                <td className="px-6 py-3 text-gray-600 text-xs">
                  {c.scopeType === "all" ? "Whole order" : `${c.scopeType}: ${c.scopeValue}`}
                </td>
                <td className="px-6 py-3 text-gray-600">{formatPrice(c.minOrderAmount)}</td>
                <td className="px-6 py-3 text-gray-500 text-xs">
                  {new Date(c.startDate).toLocaleDateString("en-IN")} &ndash;{" "}
                  {new Date(c.expiryDate).toLocaleDateString("en-IN")}
                </td>
                <td className="px-6 py-3 text-gray-600">
                  {c.usedCount}
                  {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                </td>
                <td className="px-6 py-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(c)}
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${c.status === "active" ? "text-[#10b981] bg-green-50" : "text-gray-400 bg-gray-100"}`}
                  >
                    {c.status}
                  </button>
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    aria-label={`Delete ${c.code}`}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  No coupons yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
