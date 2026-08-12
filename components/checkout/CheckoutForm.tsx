"use client";

import { useState } from "react";
import { CreditCard, Truck, Plus, Pencil } from "lucide-react";
import { PaymentMethod, PAYMENT_METHOD_LABELS } from "@/lib/payment";
import { Address, AddressInput } from "@/lib/api/addresses";
import AddressForm from "@/components/checkout/AddressForm";

const PAYMENT_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  razorpay: CreditCard,
  cod: Truck,
};

interface CheckoutFormProps {
  addresses: Address[];
  onSubmit: (selection: { addressId?: string; address?: AddressInput }, paymentMethod: PaymentMethod) => void;
  submitting: boolean;
}

export default function CheckoutForm({ addresses, onSubmit, submitting }: CheckoutFormProps) {
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [selectedId, setSelectedId] = useState<string | null>(defaultAddress?._id ?? null);
  const [newAddress, setNewAddress] = useState<AddressInput | null>(null);
  const [addingNew, setAddingNew] = useState(addresses.length === 0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("razorpay");
  const [error, setError] = useState<string | null>(null);

  const hasSelection = Boolean(newAddress) || Boolean(selectedId);

  function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!hasSelection) {
      setError("Please add or select a shipping address.");
      return;
    }
    setError(null);
    onSubmit(newAddress ? { address: newAddress } : { addressId: selectedId! }, paymentMethod);
  }

  return (
    <form
      onSubmit={handlePlaceOrder}
      className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm flex flex-col gap-6"
      noValidate
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-medium text-gray-800">Shipping Address</h2>
          {addresses.length > 0 && !addingNew && (
            <button
              type="button"
              onClick={() => setAddingNew(true)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b5cb8] hover:text-[#3b82f6]"
            >
              <Plus size={16} strokeWidth={2} />
              Add New
            </button>
          )}
        </div>

        {addingNew ? (
          <AddressForm
            onSubmit={(data) => {
              setNewAddress(data);
              setSelectedId(null);
              setAddingNew(false);
              setError(null);
            }}
            onCancel={addresses.length > 0 ? () => setAddingNew(false) : undefined}
            submitLabel="Use This Address"
            showDefaultToggle={false}
          />
        ) : newAddress ? (
          <div className="rounded-2xl border-2 border-[#1b5cb8] bg-blue-50 px-4 py-4 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-gray-800">{newAddress.name}</p>
              <p className="text-xs text-gray-500 mt-1">
                {newAddress.house}, {newAddress.street}, {newAddress.city}, {newAddress.state} {newAddress.pinCode}
              </p>
              <p className="text-xs text-gray-400 mt-1">{newAddress.mobile}</p>
            </div>
            <button
              type="button"
              onClick={() => setAddingNew(true)}
              aria-label="Edit address"
              className="text-[#1b5cb8] hover:text-[#3b82f6] shrink-0"
            >
              <Pencil size={16} strokeWidth={1.75} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Shipping address">
            {addresses.map((addr) => (
              <button
                key={addr._id}
                type="button"
                role="radio"
                aria-checked={selectedId === addr._id}
                onClick={() => setSelectedId(addr._id)}
                className={`text-left rounded-2xl border-2 px-4 py-4 transition-colors ${
                  selectedId === addr._id ? "border-[#1b5cb8] bg-blue-50" : "border-gray-100 hover:border-gray-200"
                }`}
              >
                <p className="text-sm font-medium text-gray-800">{addr.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {addr.house}, {addr.street}, {addr.city}, {addr.state} {addr.pinCode}
                </p>
                <p className="text-xs text-gray-400 mt-1">{addr.mobile}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      {!addingNew && (
        <>
          <div>
            <h2 className="text-xl font-medium text-gray-800 mb-4">Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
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
          </div>

          {error && (
            <p className="text-red-500 text-sm" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-full transition-colors"
          >
            {submitting ? "Placing Order..." : "Place Order"}
          </button>
        </>
      )}
    </form>
  );
}
