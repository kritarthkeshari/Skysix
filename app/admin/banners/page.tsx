"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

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

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const data = await apiFetch<{ banners: Banner[] }>("/api/banners?admin=true");
    setBanners(data.banners);
  }

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch on mount */
    load();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await apiFetch("/api/banners", { method: "POST", body: JSON.stringify(form) });
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't create this banner.");
    }
  }

  async function toggleStatus(banner: Banner) {
    await apiFetch(`/api/banners/${banner.id}`, {
      method: "PUT",
      body: JSON.stringify({ status: banner.status === "active" ? "inactive" : "active" }),
    });
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this banner?")) return;
    await apiFetch(`/api/banners/${id}`, { method: "DELETE" });
    load();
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
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-3 gap-4"
        >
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
          <div className="flex items-end">
            <button
              type="submit"
              className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-6 py-2.5 rounded-full transition-colors"
            >
              Create Banner
            </button>
          </div>
          {error && <p className="text-red-500 text-sm md:col-span-3">{error}</p>}
        </form>
      )}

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
    </div>
  );
}
