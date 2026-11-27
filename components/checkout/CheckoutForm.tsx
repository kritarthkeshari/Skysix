"use client";

import { useState } from "react";
import { CreditCard, Truck, Plus, Pencil, Trash2 } from "lucide-react";
import { PaymentMethod, PAYMENT_METHOD_LABELS } from "@/lib/payment";
import { Address, AddressInput, updateAddress, deleteAddress } from "@/lib/api/addresses";
import { ApiRequestError } from "@/lib/api/client";
import AddressForm from "@/components/checkout/AddressForm";

const PAYMENT_ICONS: Record<PaymentMethod, typeof CreditCard> = {
  cashfree: CreditCard,
  cod: Truck,
};

interface CheckoutFormProps {
  addresses: Address[];
  onSubmit: (selection: { addressId?: string; address?: AddressInput }, paymentMethod: PaymentMethod) => void;
  onAddressesChange: (addresses: Address[]) => void;
  submitting: boolean;
}

export default function CheckoutForm({ addresses, onSubmit, onAddressesChange, submitting }: CheckoutFormProps) {
  const defaultAddress = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [selectedId, setSelectedId] = useState<string | null>(defaultAddress?._id ?? null);
  const [newAddress, setNewAddress] = useState<AddressInput | null>(null);
  const [addingNew, setAddingNew] = useState(addresses.length === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addressBusy, setAddressBusy] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cashfree");
  const [error, setError] = useState<string | null>(null);

  const editingAddress = addresses.find((a) => a._id === editingId) ?? null;

  async function handleUpdateAddress(id: string, data: AddressInput) {
    setAddressBusy(true);
    setError(null);
    try {
      const updated = await updateAddress(id, data);
      onAddressesChange(updated);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't update this address.");
    } finally {
      setAddressBusy(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    if (!confirm("Remove this address?")) return;
    setAddressBusy(true);
    setError(null);
    try {
      const updated = await deleteAddress(id);
      onAddressesChange(updated);
      if (selectedId === id) setSelectedId(updated.find((a) => a.isDefault)?._id ?? updated[0]?._id ?? null);
      if (editingId === id) setEditingId(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't remove this address.");
    } finally {
      setAddressBusy(false);
    }
  }

  const hasSelection = Boolean(newAddress) || Boolean(selectedId);

  function handlePlaceOrder() {
    if (!hasSelection) {
      setError("Please add or select a shipping address.");
      return;
    }
    setError(null);
    onSubmit(newAddress ? { address: newAddress } : { addressId: selectedId! }, paymentMethod);
  }

  return (
    // A plain div, not <form> — AddressForm below renders its own <form>, and nested
    // <form> elements are invalid HTML (the browser collapses them, breaking submission).
    <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm flex flex-col gap-6">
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
        ) : editingAddress ? (
          <AddressForm
            initial={editingAddress}
            onSubmit={(data) => handleUpdateAddress(editingAddress._id, data)}
            onCancel={() => setEditingId(null)}
            submitting={addressBusy}
            submitLabel="Save Changes"
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Shipping address">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                role="radio"
                aria-checked={selectedId === addr._id}
                tabIndex={0}
                onClick={() => setSelectedId(addr._id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedId(addr._id)}
                className={`cursor-pointer rounded-2xl border-2 px-4 py-4 transition-colors ${
                  selectedId === addr._id ? "border-[#1b5cb8] bg-blue-50" : "border-gray-100 hover:border-gray-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-gray-800">{addr.name}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(addr._id);
                      }}
                      aria-label="Edit address"
                      className="text-gray-400 hover:text-[#1b5cb8]"
                    >
                      <Pencil size={14} strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteAddress(addr._id);
                      }}
                      aria-label="Remove address"
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={14} strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {addr.house}, {addr.street}, {addr.city}, {addr.state} {addr.pinCode}
                </p>
                <p className="text-xs text-gray-400 mt-1">{addr.mobile}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {!addingNew && !editingId && (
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
            type="button"
            onClick={handlePlaceOrder}
            disabled={submitting}
            className="w-full bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-4 rounded-full transition-colors"
          >
            {submitting ? "Placing Order..." : "Place Order"}
          </button>
        </>
      )}
    </div>
  );
}
