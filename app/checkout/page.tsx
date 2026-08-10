"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ShoppingBag } from "lucide-react";
import Footer from "@/components/shared/Footer";
import SectionHeading from "@/components/shared/SectionHeading";
import EmptyState from "@/components/shared/EmptyState";
import OrderSummary from "@/components/cart/OrderSummary";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { useCart } from "@/components/cart/CartProvider";
import { CheckoutFormData } from "@/lib/validation";
import { generateOrderId, PaymentMethod, processPayment } from "@/lib/payment";
import { saveOrder } from "@/lib/orders";
import { formatPrice } from "@/lib/format";

export default function CheckoutPage() {
  const { items, totals, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [order, setOrder] = useState<{ orderId: string; email: string; total: number } | null>(null);

  async function handleSubmit(data: CheckoutFormData, method: PaymentMethod) {
    setSubmitting(true);
    setPaymentError(null);

    const orderId = generateOrderId();
    const result = await processPayment({ method, amount: totals.total, orderId });

    setSubmitting(false);

    if (result.success) {
      saveOrder({
        orderId: result.orderId,
        email: data.email,
        items,
        total: totals.total,
        placedAt: new Date().toISOString(),
      });
      setOrder({ orderId: result.orderId, email: data.email, total: totals.total });
      clearCart();
    } else {
      setPaymentError(result.error ?? "Payment failed. Please try again.");
    }
  }

  if (order) {
    return (
      <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
        <div className="w-full max-w-2xl mx-auto px-4 relative z-20">
          <div className="bg-white rounded-[2rem] p-10 md:p-16 shadow-sm flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-green-50 text-[#10b981] flex items-center justify-center mb-6">
              <CheckCircle2 size={32} strokeWidth={1.5} />
            </div>
            <h1 className="text-[#1b5cb8] text-3xl md:text-4xl font-light mb-3">Order Confirmed</h1>
            <p className="text-gray-500 font-light max-w-md mb-6">
              Thanks for shopping with Skyxis. A confirmation has been &ldquo;sent&rdquo; to {order.email} in this
              demo checkout. Your order reference is below.
            </p>
            <div className="bg-gray-50 rounded-2xl px-6 py-4 flex items-center justify-between w-full max-w-sm mb-8">
              <span className="text-gray-500 text-sm">Order ID</span>
              <span className="text-gray-800 font-mono font-medium">{order.orderId}</span>
            </div>
            <div className="bg-gray-50 rounded-2xl px-6 py-4 flex items-center justify-between w-full max-w-sm mb-8">
              <span className="text-gray-500 text-sm">Amount Paid</span>
              <span className="text-gray-800 font-medium">{formatPrice(order.total)}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/support?order=${encodeURIComponent(order.orderId)}`}
                className="bg-white border-2 border-[#1b5cb8] text-[#1b5cb8] hover:bg-blue-50 font-medium px-8 py-3 rounded-full transition-colors"
              >
                Track This Order
              </Link>
              <Link
                href="/products"
                className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium px-8 py-3 rounded-full transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
        <div className="w-full max-w-2xl mx-auto px-4 relative z-20 bg-white rounded-[2rem] shadow-sm">
          <EmptyState
            icon={ShoppingBag}
            title="Nothing to check out"
            description="Your cart is empty. Add a product before proceeding to checkout."
            action={
              <Link
                href="/products"
                className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
              >
                Shop Now
              </Link>
            }
          />
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <SectionHeading title="Checkout" description="Almost there — just a few details left." />

      <div className="w-full max-w-6xl mx-auto px-4 md:px-12 relative z-20">
        {paymentError && (
          <div
            role="alert"
            className="bg-red-50 text-red-600 rounded-2xl px-5 py-4 mb-6 flex items-start gap-3"
          >
            <AlertCircle size={20} className="shrink-0 mt-0.5" strokeWidth={1.75} />
            <p className="text-sm">{paymentError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <CheckoutForm onSubmit={handleSubmit} submitting={submitting} />
          </div>
          <div className="lg:col-span-1">
            <OrderSummary showPromoCode={false} />
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
