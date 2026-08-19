"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Search } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { useConfirm } from "@/components/admin/ConfirmProvider";
import Modal from "@/components/admin/Modal";
import Pagination from "@/components/admin/Pagination";

interface Banner {
  id: string;
  image: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaUrl?: string;
  status: string;
}

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

const EMPTY = { image: "", title: "", subtitle: "", ctaText: "", ctaUrl: "" };

const PAGE_SIZE = 12;

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const confirm = useConfirm();

  async function load(pageToLoad = page) {
    const params = new URLSearchParams({
      admin: "true",
      search,
      page: String(pageToLoad),
      pageSize: String(PAGE_SIZE),
    });
    const data = await apiFetch<{ banners: Banner[]; total: number }>(`/api/banners?${params}`);
    setBanners(data.banners);
    setTotal(data.total);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by search */
    setPage(1);

    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    if (page === 1) return; // already loaded by the search effect
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch keyed by page */
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/api/banners", { method: "POST", body: JSON.stringify(form) });
      setForm(EMPTY);
      setShowForm(false);
      load(page);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't create this banner.");
    }
  }

  async function toggleStatus(banner: Banner) {
    await apiFetch(`/api/banners/${banner.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: banner.status === "active" ? "inactive" : "active" }),
    });
    load(page);
  }

  async function handleDelete(id: string) {
    if (
      !(await confirm({
        title: "Delete banner",
        message: "Delete this banner? This can't be undone.",
        danger: true,
      }))
    )
      return;
    await apiFetch(`/api/banners/${id}`, { method: "DELETE" });
    load(page);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-gray-800">Banners</h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          <Plus size={16} strokeWidth={2} />
          Add Banner
        </button>
      </div>

      {showForm && (
        <Modal title="Add Banner" onClose={() => setShowForm(false)} maxWidth="max-w-lg">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Image URL
              <input
                required
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Title
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Subtitle
              <input
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              CTA Text
              <input
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              CTA URL
              <input
                value={form.ctaUrl}
                onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                className={inputClass}
              />
            </label>
            <button
              type="submit"
              className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
            >
              Create Banner
            </button>
            {error && <p className="text-red-500 text-sm">{error}</p>}
          </form>
        </Modal>
      )}

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title"
          className="w-full bg-white border border-gray-100 rounded-full pl-10 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {banners.map((b) => (
          <div key={b.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {b.image && (
              <div className="h-32 bg-gray-100 bg-cover bg-center" style={{ backgroundImage: `url(${b.image})` }} />
            )}
            <div className="p-4">
              <p className="font-medium text-gray-800 text-sm">{b.title}</p>
              {b.subtitle && <p className="text-xs text-gray-400 mt-1">{b.subtitle}</p>}
              <div className="flex items-center justify-between mt-3">
                <button
                  type="button"
                  onClick={() => toggleStatus(b)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${b.status === "active" ? "text-[#10b981] bg-green-50" : "text-gray-400 bg-gray-100"}`}
                >
                  {b.status}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id)}
                  aria-label={`Delete ${b.title}`}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {banners.length === 0 && (
          <p className="text-gray-400 text-sm col-span-full text-center py-8">No banners yet.</p>
        )}
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
    </div>
  );
}
