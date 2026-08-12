"use client";

import { useEffect, useState } from "react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

interface HomepageContent {
  heroTitle: string;
  heroSubtitle: string;
  statementText: string;
  showDeals: boolean;
  showTestimonials: boolean;
  showNewArrivals: boolean;
  showBestSellers: boolean;
  showPromoBanner: boolean;
  showNewsletter: boolean;
}

const SECTION_TOGGLES: { key: keyof HomepageContent; label: string }[] = [
  { key: "showDeals", label: "Deals / Discounts" },
  { key: "showTestimonials", label: "Customer Testimonials" },
  { key: "showNewArrivals", label: "New Arrivals" },
  { key: "showBestSellers", label: "Best Sellers" },
  { key: "showPromoBanner", label: "Promotional Banner" },
  { key: "showNewsletter", label: "Newsletter Signup" },
];

export default function AdminHomepagePage() {
  const [form, setForm] = useState<HomepageContent | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ content: HomepageContent }>("/api/admin/homepage").then((data) => setForm(data.content));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSubmitting(true);
    setSaved(false);
    setError(null);
    try {
      await apiFetch("/api/admin/homepage", { method: "PUT", body: JSON.stringify(form) });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save homepage content.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!form) return <div>Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Homepage Content</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm max-w-2xl flex flex-col gap-5">
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Hero Title (use a line break for a new line)
          <textarea
            required
            rows={2}
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Hero Subtitle
          <textarea
            required
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </label>
        <label className="flex flex-col text-sm font-medium text-gray-700">
          Typographic Statement (use line breaks for the multi-line display)
          <textarea
            required
            rows={4}
            value={form.statementText}
            onChange={(e) => setForm({ ...form, statementText: e.target.value })}
            className={`${inputClass} resize-none`}
          />
        </label>

        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">Sections</span>
          <div className="flex flex-col gap-2">
            {SECTION_TOGGLES.map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={form[key] as boolean}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {saved && <p className="text-[#10b981] text-sm">Homepage content saved.</p>}

        <button
          type="submit"
          disabled={submitting}
          className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
