"use client";

import { useState } from "react";
import { CreditCard, Truck, Wallet } from "lucide-react";
import { CheckoutFormData, validateCheckoutForm } from "@/lib/validation";
import { PaymentMethod, PAYMENT_METHOD_LABELS } from "@/lib/payment";

const PAYMENT_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  card: CreditCard,
  paypal: Wallet,
  cod: Truck,
};

const EMPTY_FORM: CheckoutFormData = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

interface CheckoutFormProps {
  onSubmit: (data: CheckoutFormData, paymentMethod: PaymentMethod) => void;
  submitting: boolean;
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-gray-700">
        {label}
        {children}
      </label>
      {error && (
        <p className="text-red-500 text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass =
  "mt-1.5 w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30";

export default function CheckoutForm({ onSubmit, submitting }: CheckoutFormProps) {
  const [form, setForm] = useState<CheckoutFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  function updateField<K extends keyof CheckoutFormData>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      onSubmit(form, paymentMethod);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm flex flex-col gap-6" noValidate>
      <div>
        <h2 className="text-xl font-medium text-gray-800 mb-4">Contact Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.fullName}>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              className={inputClass}
              autoComplete="name"
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={inputClass}
              autoComplete="email"
            />
          </Field>
          <Field label="Phone Number" error={errors.phone}>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className={inputClass}
              autoComplete="tel"
            />
          </Field>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-medium text-gray-800 mb-4">Shipping Address</h2>
        <div className="grid grid-cols-1 gap-4">
          <Field label="Street Address" error={errors.address}>
            <input
              type="text"
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              className={inputClass}
              autoComplete="street-address"
            />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="City" error={errors.city}>
              <input
                type="text"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
                className={inputClass}
                autoComplete="address-level2"
              />
            </Field>
            <Field label="State" error={errors.state}>
              <input
                type="text"
                value={form.state}
                onChange={(e) => updateField("state", e.target.value)}
                className={inputClass}
                autoComplete="address-level1"
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Postal Code" error={errors.postalCode}>
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => updateField("postalCode", e.target.value)}
                className={inputClass}
                autoComplete="postal-code"
              />
            </Field>
            <Field label="Country" error={errors.country}>
              <input
                type="text"
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
                className={inputClass}
                autoComplete="country-name"
              />
            </Field>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-medium text-gray-800 mb-4">Payment Method</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Payment method">
          {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => {
            const Icon = PAYMENT_ICONS[method];
            const selected = paymentMethod === method;
            return (
              <button
                key={method}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPaymentMethod(method)}
                className={`flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-4 transition-colors ${
                  selected ? "border-[#1b5cb8] bg-blue-50" : "border-gray-100 hover:border-gray-200"
                }`}
              >
                <Icon size={20} className={selected ? "text-[#1b5cb8]" : "text-gray-400"} strokeWidth={1.75} />
                <span className={`text-xs font-medium ${selected ? "text-[#1b5cb8]" : "text-gray-600"}`}>
                  {PAYMENT_METHOD_LABELS[method]}
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-gray-400 mt-3">
          Demo mode: no real payment provider is connected. Card and PayPal payments are simulated for
          testing this checkout flow.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-full transition-colors"
      >
        {submitting ? "Placing Order..." : "Place Order"}
      </button>
    </form>
  );
}
