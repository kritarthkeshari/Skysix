"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import CartItem from "@/components/cart/CartItem";
import OrderSummary from "@/components/cart/OrderSummary";
import EmptyState from "@/components/shared/EmptyState";

export default function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer } = useCart();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-60">
      <button
        type="button"
        aria-label="Close cart"
        onClick={closeDrawer}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="absolute top-0 right-0 h-full w-full sm:w-[420px] bg-[#f4f7fb] shadow-2xl flex flex-col animate-slide-in-right"
      >
        <div className="flex items-center justify-between px-6 py-6">
          <h2 className="text-xl font-medium text-gray-800 flex items-center gap-2">
            <ShoppingBag size={20} strokeWidth={1.75} />
            Your Cart
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="text-gray-400 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is empty"
              description="Browse the lineup and add something you'll love."
              action={
                <Link
                  href="/products"
                  onClick={closeDrawer}
                  className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
                >
                  Shop Now
                </Link>
              }
            />
          ) : (
            <div className="bg-white rounded-[2rem] px-5">
              {items.map((item) => (
                <CartItem key={`${item.productId}-${JSON.stringify(item.selectedVariants)}`} item={item} />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-6 flex flex-col gap-3">
            <OrderSummary
              showPromoCode={false}
              cta={
                <div className="flex flex-col gap-3">
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="w-full text-center bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium py-3.5 rounded-full transition-colors"
                  >
                    Proceed to Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="w-full text-center text-gray-500 hover:text-gray-700 text-sm font-medium py-2 transition-colors"
                  >
                    Continue Shopping
                  </button>
                </div>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
