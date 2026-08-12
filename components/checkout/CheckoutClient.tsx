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
import { Address, AddressInput } from "@/lib/api/addresses";
import { PaymentMethod } from "@/lib/payment";
import { createOrder, verifyRazorpayPayment } from "@/lib/api/checkout";
import { openRazorpayCheckout } from "@/lib/payment";
import { Order } from "@/lib/orders";
import { ApiRequestError } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";

export default function CheckoutClient({
  initialAddresses,
  userEmail,
  userName,
  userPhone,
}: {
  initialAddresses: Address[];
  userEmail: string;
  userName: string;
  userPhone?: string;
}) {
  const { items, promoCode, clearCart } = useCart();
  const [addresses, setAddresses] = useState(initialAddresses);
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [order, setOrder] = useState<Order | null>(null);

  async function handleSubmit(selection: { addressId?: string; address?: AddressInput }, paymentMethod: PaymentMethod) {
    setSubmitting(true);
    setPaymentError(null);

    try {
      const {
        order: createdOrder,
        razorpayOrderId,
        keyId,
      } = await createOrder({
        ...selection,
        items: items.map((i) => ({ slug: i.productId, quantity: i.quantity, selectedVariants: i.selectedVariants })),
        couponCode: promoCode ?? undefined,
        paymentMethod,
      });

      if (selection.address) {
        // New address entered inline — reflect it locally so a retry doesn't ask again.
        setAddresses((prev) => [...prev, { ...selection.address!, _id: "pending", isDefault: prev.length === 0 }]);
      }

      if (paymentMethod === "cod") {
        setOrder(createdOrder);
        clearCart();
        return;
      }

      if (!razorpayOrderId || !keyId) throw new Error("Payment couldn't be started. Please try again.");

      const result = await openRazorpayCheckout({
        keyId,
        amount: createdOrder.total,
        orderId: razorpayOrderId,
        customerName: userName,
        customerEmail: userEmail,
        customerPhone: userPhone,
      });

      if (!result) {
        setPaymentError("Payment was cancelled. Your order is saved — you can retry from Order History.");
        return;
      }

      const { order: verifiedOrder } = await verifyRazorpayPayment({
        orderNumber: createdOrder.orderNumber,
        ...result,
      });
      setOrder(verifiedOrder);
      clearCart();
    } catch (err) {
      setPaymentError(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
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
              Thanks for shopping with Skyxis. A confirmation has been sent to {order.email}. Your order reference is
              below.
            </p>
            <div className="bg-gray-50 rounded-2xl px-6 py-4 flex items-center justify-between w-full max-w-sm mb-8">
              <span className="text-gray-500 text-sm">Order ID</span>
              <span className="text-gray-800 font-mono font-medium">{order.orderNumber}</span>
            </div>
            <div className="bg-gray-50 rounded-2xl px-6 py-4 flex items-center justify-between w-full max-w-sm mb-8">
              <span className="text-gray-500 text-sm">Amount {order.paymentMethod === "cod" ? "Due" : "Paid"}</span>
              <span className="text-gray-800 font-medium">{formatPrice(order.total)}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/support?order=${encodeURIComponent(order.orderNumber)}`}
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
          <div role="alert" className="bg-red-50 text-red-600 rounded-2xl px-5 py-4 mb-6 flex items-start gap-3">
            <AlertCircle size={20} className="shrink-0 mt-0.5" strokeWidth={1.75} />
            <p className="text-sm">{paymentError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2">
            <CheckoutForm
              addresses={addresses}
              onSubmit={handleSubmit}
              onAddressesChange={setAddresses}
              submitting={submitting}
            />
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
