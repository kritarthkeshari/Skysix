"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, History, Search, ImageOff } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import Modal from "@/components/admin/Modal";
import Pagination from "@/components/admin/Pagination";

interface InventoryProduct {
  slug: string;
  name: string;
  sku: string;
  stock: number;
  image?: string;
}

interface StockHistoryRow {
  id: string;
  productSlug: string;
  change: number;
  resultingStock: number;
  reason: string;
  note: string;
  at: string;
}

const FILTERS = [
  { key: "", label: "All" },
  { key: "low", label: "Low Stock" },
  { key: "out", label: "Out of Stock" },
];

const PAGE_SIZE = 20;

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const [history, setHistory] = useState<StockHistoryRow[]>([]);
  const [adjusting, setAdjusting] = useState<string | null>(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustNote, setAdjustNote] = useState("");

  async function load(pageToLoad: number) {
    const params = new URLSearchParams({ page: String(pageToLoad), pageSize: String(PAGE_SIZE) });
    if (filter) params.set("filter", filter);
    if (search) params.set("search", search);
    const data = await apiFetch<{ products: InventoryProduct[]; total: number }>(
      `/api/admin/inventory?${params.toString()}`
    );
    setProducts(data.products);
    setTotal(data.total);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by filter/search */
    setPage(1);

    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, search]);

  useEffect(() => {
    if (page === 1) return; // already loaded by the filter/search effect
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by page */
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function openHistory(slug: string) {
    setHistoryFor(slug);
    const data = await apiFetch<{ history: StockHistoryRow[] }>(
      `/api/admin/inventory/history?slug=${slug}&pageSize=20`
    );
    setHistory(data.history);
  }

  async function submitAdjustment(slug: string) {
    const change = Number(adjustAmount);
    if (!change) return;
    await apiFetch("/api/admin/inventory/adjust", {
      method: "POST",
      body: JSON.stringify({ slug, change, note: adjustNote || undefined }),
    });
    setAdjusting(null);
    setAdjustAmount("");
    setAdjustNote("");
    load(page);
    if (historyFor === slug) openHistory(slug);
  }

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Inventory</h1>

      <div className="flex gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`text-sm font-medium px-4 py-2 rounded-full transition-colors ${filter === f.key ? "bg-[#1b5cb8] text-white" : "bg-white text-gray-500 hover:bg-gray-100"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or SKU"
          className="w-full bg-white border border-gray-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-400 text-xs">
              <th className="px-6 py-3 font-medium">Image</th>
              <th className="px-6 py-3 font-medium">Product</th>
              <th className="px-6 py-3 font-medium">SKU</th>
              <th className="px-6 py-3 font-medium">Stock</th>
              <th className="px-6 py-3 font-medium">Adjust</th>
              <th className="px-6 py-3 font-medium text-right">History</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.slug} className="border-t border-gray-50 hover:bg-gray-50 align-top">
                <td className="px-6 py-3">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- arbitrary uploaded/local paths, not an optimizable known asset
                    <img
                      src={p.image}
                      alt=""
                      className="w-10 h-10 rounded-lg object-cover bg-gray-100 border border-gray-100"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300">
                      <ImageOff size={16} strokeWidth={1.5} />
                    </div>
                  )}
                </td>
                <td className="px-6 py-3 font-medium text-gray-800">{p.name}</td>
                <td className="px-6 py-3 text-gray-500 font-mono text-xs">{p.sku}</td>
                <td className="px-6 py-3">
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${p.stock <= 0 ? "text-red-500" : p.stock <= 10 ? "text-amber-500" : "text-gray-700"}`}
                  >
                    {p.stock <= 10 && <AlertTriangle size={13} strokeWidth={2} />}
                    {p.stock}
                  </span>
                </td>
                <td className="px-6 py-3">
                  {adjusting === p.slug ? (
                    <div className="flex flex-col gap-2 max-w-xs">
                      <input
                        type="number"
                        placeholder="+10 or -5"
                        value={adjustAmount}
                        onChange={(e) => setAdjustAmount(e.target.value)}
                        className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-sm w-28"
                      />
                      <input
                        placeholder="Note (optional)"
                        value={adjustNote}
                        onChange={(e) => setAdjustNote(e.target.value)}
                        className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => submitAdjustment(p.slug)}
                          className="text-xs font-medium bg-[#1b5cb8] text-white px-3 py-1.5 rounded-full"
                        >
                          Apply
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdjusting(null)}
                          className="text-xs font-medium text-gray-500"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAdjusting(p.slug)}
                      className="text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
                    >
                      Adjust Stock
                    </button>
                  )}
                </td>
                <td className="px-6 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openHistory(p.slug)}
                    aria-label={`View history for ${p.name}`}
                    className="text-gray-400 hover:text-[#1b5cb8]"
                  >
                    <History size={16} strokeWidth={1.75} />
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                  No products match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />

      {historyFor && (
        <Modal title={`Stock History — ${historyFor}`} onClose={() => setHistoryFor(null)} maxWidth="max-w-lg">
          <div className="flex flex-col gap-2">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2">
                <div>
                  <span className={h.change > 0 ? "text-[#10b981] font-medium" : "text-red-500 font-medium"}>
                    {h.change > 0 ? "+" : ""}
                    {h.change}
                  </span>
                  <span className="text-gray-400 ml-2 capitalize">{h.reason.replace("_", " ")}</span>
                  {h.note && <span className="text-gray-400 ml-2">— {h.note}</span>}
                </div>
                <span className="text-xs text-gray-400">{new Date(h.at).toLocaleString("en-IN")}</span>
              </div>
            ))}
            {history.length === 0 && <p className="text-gray-400 text-sm">No stock movements yet.</p>}
          </div>
        </Modal>
      )}
    </div>
  );
}
