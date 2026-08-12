"use client";

import { useState } from "react";
import { AddressInput } from "@/lib/api/addresses";

const EMPTY: AddressInput = {
  name: "",
  mobile: "",
  house: "",
  street: "",
  city: "",
  state: "",
  country: "India",
  pinCode: "",
  isDefault: false,
};

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col text-sm font-medium text-gray-700">
      {label}
      {children}
    </label>
  );
}

export default function AddressForm({
  initial,
  onSubmit,
  onCancel,
  submitting,
  submitLabel = "Save Address",
  showDefaultToggle = true,
}: {
  initial?: AddressInput;
  onSubmit: (data: AddressInput) => void;
  onCancel?: () => void;
  submitting?: boolean;
  submitLabel?: string;
  showDefaultToggle?: boolean;
}) {
  const [form, setForm] = useState<AddressInput>(initial ?? EMPTY);

  function update<K extends keyof AddressInput>(key: K, value: AddressInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Full Name">
          <input
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputClass}
            autoComplete="name"
          />
        </Field>
        <Field label="Mobile Number">
          <input
            required
            value={form.mobile}
            onChange={(e) => update("mobile", e.target.value)}
            className={inputClass}
            autoComplete="tel"
          />
        </Field>
      </div>
      <Field label="House / Building">
        <input required value={form.house} onChange={(e) => update("house", e.target.value)} className={inputClass} />
      </Field>
      <Field label="Street">
        <input
          required
          value={form.street}
          onChange={(e) => update("street", e.target.value)}
          className={inputClass}
          autoComplete="street-address"
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="City">
          <input
            required
            value={form.city}
            onChange={(e) => update("city", e.target.value)}
            className={inputClass}
            autoComplete="address-level2"
          />
        </Field>
        <Field label="State">
          <input
            required
            value={form.state}
            onChange={(e) => update("state", e.target.value)}
            className={inputClass}
            autoComplete="address-level1"
          />
        </Field>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="PIN / ZIP Code">
          <input
            required
            value={form.pinCode}
            onChange={(e) => update("pinCode", e.target.value)}
            className={inputClass}
            autoComplete="postal-code"
          />
        </Field>
        <Field label="Country">
          <input
            required
            value={form.country}
            onChange={(e) => update("country", e.target.value)}
            className={inputClass}
            autoComplete="country-name"
          />
        </Field>
      </div>

      {showDefaultToggle && (
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={form.isDefault ?? false}
            onChange={(e) => update("isDefault", e.target.checked)}
          />
          Set as default address
        </label>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:opacity-60 text-white text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm text-gray-500 hover:text-gray-700">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
