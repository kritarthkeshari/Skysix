"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { StoreSettings, DEFAULT_SETTINGS } from "@/lib/api/settings";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

export default function AdminSettingsPage() {
  const [form, setForm] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<StoreSettings>("/api/settings").then(setForm);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSaved(false);
    setError(null);
    try {
      await apiFetch("/api/settings", { method: "PUT", body: JSON.stringify(form) });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save settings.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-medium text-gray-800 mb-6">Shipping &amp; Tax Settings</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm max-w-2xl flex flex-col gap-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Shipping Charge (₹)
            <input
              type="number"
              min={0}
              value={form.shippingFee}
              onChange={(e) => setForm({ ...form, shippingFee: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Free Shipping Threshold (₹)
            <input
              type="number"
              min={0}
              value={form.freeShippingThreshold}
              onChange={(e) => setForm({ ...form, freeShippingThreshold: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Default Delivery Estimate
            <input
              value={form.defaultDeliveryEstimate}
              onChange={(e) => setForm({ ...form, defaultDeliveryEstimate: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-gray-700">
            Tax Rate (%)
            <input
              type="number"
              min={0}
              max={100}
              value={form.taxRatePercent}
              onChange={(e) => setForm({ ...form, taxRatePercent: Number(e.target.value) })}
              className={inputClass}
            />
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Delivery Zones (by PIN prefix)</span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  deliveryZones: [...form.deliveryZones, { pinPrefix: "", label: "", estimatedDays: 5 }],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              <Plus size={14} strokeWidth={2} />
              Add Zone
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {form.deliveryZones.map((zone, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  placeholder="PIN prefix e.g. 56"
                  value={zone.pinPrefix}
                  onChange={(e) => {
                    const next = [...form.deliveryZones];
                    next[i] = { ...next[i], pinPrefix: e.target.value };
                    setForm({ ...form, deliveryZones: next });
                  }}
                  className={`${inputClass} mt-0 w-32`}
                />
                <input
                  placeholder="Zone label e.g. Bengaluru"
                  value={zone.label}
                  onChange={(e) => {
                    const next = [...form.deliveryZones];
                    next[i] = { ...next[i], label: e.target.value };
                    setForm({ ...form, deliveryZones: next });
                  }}
                  className={`${inputClass} mt-0 flex-1`}
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Days"
                  value={zone.estimatedDays}
                  onChange={(e) => {
                    const next = [...form.deliveryZones];
                    next[i] = { ...next[i], estimatedDays: Number(e.target.value) };
                    setForm({ ...form, deliveryZones: next });
                  }}
                  className={`${inputClass} mt-0 w-24`}
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, deliveryZones: form.deliveryZones.filter((_, idx) => idx !== i) })}
                  aria-label="Remove zone"
                  className="text-gray-400 hover:text-red-500 shrink-0"
                >
                  <Trash2 size={16} strokeWidth={1.75} />
                </button>
              </div>
            ))}
            {form.deliveryZones.length === 0 && (
              <p className="text-xs text-gray-400">
                No zones configured — every address uses the default estimate above.
              </p>
            )}
          </div>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {saved && <p className="text-[#10b981] text-sm">Settings saved.</p>}

        <button
          type="submit"
          disabled={submitting}
          className="self-start bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white font-medium px-8 py-3 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : "Save Settings"}
        </button>
      </form>
    </div>
  );
}
