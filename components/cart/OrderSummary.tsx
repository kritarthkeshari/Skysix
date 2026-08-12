"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/components/cart/CartProvider";

export default function OrderSummary({
  showPromoCode = true,
  cta,
}: {
  showPromoCode?: boolean;
  cta?: React.ReactNode;
}) {
  const { totals, settings, promoCode, promoError, promoLoading, applyPromoCode, clearPromoCode } = useCart();
  const [promoInput, setPromoInput] = useState("");

  const amountToFreeDelivery = Math.max(0, settings.freeShippingThreshold - totals.subtotal);

  return (
    <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-sm flex flex-col">
      <h2 className="text-xl font-medium text-gray-800 mb-6">Order Summary</h2>

      {showPromoCode && (
        <div className="mb-6">
          {promoCode ? (
            <div className="flex items-center justify-between bg-green-50 text-[#10b981] text-sm font-medium px-4 py-3 rounded-xl">
              <span>Promo &ldquo;{promoCode}&rdquo; applied</span>
              <button type="button" onClick={clearPromoCode} className="underline">
                Remove
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyPromoCode(promoInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Promo code"
                className="flex-1 bg-gray-50 border border-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
              />
              <button
                type="submit"
                disabled={promoLoading}
                className="bg-gray-100 hover:bg-gray-200 disabled:opacity-60 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
              >
                {promoLoading ? "Checking..." : "Apply"}
              </button>
            </form>
          )}
          {promoError && <p className="text-red-500 text-xs mt-2">{promoError}</p>}
        </div>
      )}

      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-center justify-between text-gray-500">
          <span>Subtotal</span>
          <span className="text-gray-800 font-medium">{formatPrice(totals.subtotal)}</span>
        </div>
        {totals.discountAmount > 0 && (
          <div className="flex items-center justify-between text-[#10b981]">
            <span>Discount</span>
            <span className="font-medium">&minus;{formatPrice(totals.discountAmount)}</span>
          </div>
        )}
        <div className="flex items-center justify-between text-gray-500">
          <span>Delivery</span>
          <span className="text-gray-800 font-medium">
            {totals.deliveryFee === 0 ? "Free" : formatPrice(totals.deliveryFee)}
          </span>
        </div>
        {totals.deliveryFee > 0 && amountToFreeDelivery > 0 && (
          <p className="text-xs text-gray-400">Add {formatPrice(amountToFreeDelivery)} more for free delivery.</p>
        )}
        {totals.tax > 0 && (
          <div className="flex items-center justify-between text-gray-500">
            <span>Tax ({settings.taxRatePercent}%)</span>
            <span className="text-gray-800 font-medium">{formatPrice(totals.tax)}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-100">
        <span className="text-gray-800 font-medium">Total</span>
        <span className="text-gray-800 font-bold text-2xl">{formatPrice(totals.total)}</span>
      </div>

      {cta && <div className="mt-6">{cta}</div>}
    </div>
  );
}
