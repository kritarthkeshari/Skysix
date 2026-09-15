"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, ApiRequestError } from "@/lib/api/client";
import { StoreSettings, DEFAULT_SETTINGS, FooterLink } from "@/lib/api/settings";
import ImageUploadField from "@/components/admin/ImageUploadField";

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

/** Add/edit/remove repeater for label+url pairs, shared by the footer nav and policy link lists. */
function LinkListEditor({
  title,
  links,
  onChange,
}: {
  title: string;
  links: FooterLink[];
  onChange: (links: FooterLink[]) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-gray-600">{title}</h3>
        <button
          type="button"
          onClick={() => onChange([...links, { label: "", url: "" }])}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
        >
          <Plus size={14} strokeWidth={2} />
          Add Link
        </button>
      </div>
      {links.map((link, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input
            placeholder="Label"
            value={link.label}
            onChange={(e) => {
              const next = [...links];
              next[i] = { ...next[i], label: e.target.value };
              onChange(next);
            }}
            className={`${inputClass} mt-0 flex-1`}
          />
          <input
            placeholder="/url or https://..."
            value={link.url}
            onChange={(e) => {
              const next = [...links];
              next[i] = { ...next[i], url: e.target.value };
              onChange(next);
            }}
            className={`${inputClass} mt-0 flex-1`}
          />
          <button
            type="button"
            onClick={() => onChange(links.filter((_, idx) => idx !== i))}
            aria-label="Remove link"
            className="text-gray-400 hover:text-red-500 shrink-0"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>
      ))}
      {links.length === 0 && <p className="text-xs text-gray-400">No links configured.</p>}
    </div>
  );
}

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

      <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-800 mb-1">Shipping</h2>
          <p className="text-xs text-gray-400 mb-4">
            Controls the shipping fee charged at checkout and the delivery estimate shown to customers.
          </p>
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
              <p className="text-xs text-gray-400 mt-1">
                Added to every order&apos;s total unless free shipping applies.
              </p>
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
              <p className="text-xs text-gray-400 mt-1">
                Orders at or above this amount ship free. Set to 0 to always charge shipping.
              </p>
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Default Delivery Estimate
              <input
                value={form.defaultDeliveryEstimate}
                onChange={(e) => setForm({ ...form, defaultDeliveryEstimate: e.target.value })}
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1">
                Shown to customers when their PIN doesn&apos;t match any configured zone below.
              </p>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-800 mb-1">Tax</h2>
          <p className="text-xs text-gray-400 mb-4">Controls the tax rate applied to orders at checkout.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <p className="text-xs text-gray-400 mt-1">
                Applied store-wide unless a product has its own tax rate override.
              </p>
            </label>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-semibold text-gray-800">Delivery Zones</h2>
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
          <p className="text-xs text-gray-400 mb-4">
            Match a customer&apos;s PIN code by its prefix to show a zone-specific delivery estimate. Leave empty to use
            the default estimate above.
          </p>
          <div className="flex flex-col gap-3">
            {form.deliveryZones.map((zone, i) => (
              <div key={i} className="flex gap-2 items-end">
                <label className="flex flex-col text-[10px] text-gray-400 w-32">
                  PIN Prefix
                  <input
                    placeholder="e.g. 56"
                    value={zone.pinPrefix}
                    onChange={(e) => {
                      const next = [...form.deliveryZones];
                      next[i] = { ...next[i], pinPrefix: e.target.value };
                      setForm({ ...form, deliveryZones: next });
                    }}
                    className={`${inputClass} mt-0.5`}
                  />
                </label>
                <label className="flex flex-col text-[10px] text-gray-400 flex-1">
                  Area Name
                  <input
                    placeholder="e.g. Bengaluru"
                    value={zone.label}
                    onChange={(e) => {
                      const next = [...form.deliveryZones];
                      next[i] = { ...next[i], label: e.target.value };
                      setForm({ ...form, deliveryZones: next });
                    }}
                    className={`${inputClass} mt-0.5`}
                  />
                </label>
                <label className="flex flex-col text-[10px] text-gray-400 w-24">
                  Delivery Days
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
                    className={`${inputClass} mt-0.5`}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, deliveryZones: form.deliveryZones.filter((_, idx) => idx !== i) })}
                  aria-label="Remove zone"
                  className="text-gray-400 hover:text-red-500 shrink-0 mb-2.5"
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

        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col gap-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-800 mb-1">Branding &amp; Footer</h2>
            <p className="text-xs text-gray-400">
              Controls the site logo (navbar + footer) and the content shown in the storefront footer.
            </p>
          </div>

          <ImageUploadField
            label="Site Logo"
            value={form.logoUrl}
            onChange={(logoUrl) => setForm({ ...form, logoUrl })}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Contact Address / Tagline
              <textarea
                rows={3}
                value={form.contactAddress}
                onChange={(e) => setForm({ ...form, contactAddress: e.target.value })}
                className={inputClass}
              />
              <p className="text-xs text-gray-400 mt-1">One line per row — shown in the footer contact column.</p>
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Working Hours
              <input
                value={form.contactHours}
                onChange={(e) => setForm({ ...form, contactHours: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Support Email
              <input
                type="email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Copyright Text
              <input
                value={form.copyrightText}
                onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
                className={inputClass}
              />
            </label>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-gray-600 mb-3">Social Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(["youtube", "instagram", "facebook", "linkedin"] as const).map((key) => (
                <label key={key} className="flex flex-col text-sm font-medium text-gray-700 capitalize">
                  {key}
                  <input
                    placeholder="https://..."
                    value={form.socialLinks[key]}
                    onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, [key]: e.target.value } })}
                    className={`${inputClass} normal-case`}
                  />
                </label>
              ))}
            </div>
          </div>

          <LinkListEditor
            title="Footer Links"
            links={form.footerLinks}
            onChange={(footerLinks) => setForm({ ...form, footerLinks })}
          />

          <LinkListEditor
            title="Policy Links"
            links={form.policyLinks}
            onChange={(policyLinks) => setForm({ ...form, policyLinks })}
          />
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
