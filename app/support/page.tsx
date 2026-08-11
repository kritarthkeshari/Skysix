"use client";

import { Suspense } from "react";
import Image from "next/image";
import Footer from "@/components/shared/Footer";
import { ShoppingBag, MessageSquare } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/format";
import OrderTracker from "@/components/support/OrderTracker";
import ContactForm from "@/components/support/ContactForm";
import FaqAccordion from "@/components/support/FaqAccordion";

export default function SupportPage() {
  const { items, itemCount, totals, openDrawer } = useCart();

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">

      {/* Hero Section */}
      <div className="w-full flex flex-col items-center justify-center px-4 mb-24 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center">
          How can we help?
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-4 max-w-2xl text-center">
          Manage your orders or get in touch with our support team.
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-20 mb-32">

        {/* Cart & Orders Section */}
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm flex flex-col">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-6">
            <ShoppingBag size={24} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-light text-[#1b5cb8] mb-2">Your Cart</h2>

          {itemCount === 0 ? (
            <p className="text-gray-500 font-light mb-8">Your cart is currently empty.</p>
          ) : (
            <div className="mb-8">
              <p className="text-gray-500 font-light mb-4">
                {itemCount} item{itemCount === 1 ? "" : "s"} waiting for checkout, totalling{" "}
                <span className="text-gray-800 font-medium">{formatPrice(totals.total)}</span>.
              </p>
              <div className="flex flex-col gap-2">
                {items.slice(0, 3).map((item) => (
                  <div
                    key={`${item.productId}-${JSON.stringify(item.selectedVariants)}`}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`relative w-10 h-10 rounded-lg overflow-hidden shrink-0 ${item.image.src ? "" : item.image.color}`}
                    >
                      {item.image.src && (
                        <Image src={item.image.src} alt={item.image.alt} fill sizes="40px" className="object-cover" />
                      )}
                    </div>
                    <span className="text-sm text-gray-700 line-clamp-1">
                      {item.quantity}&times; {item.name}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={openDrawer}
                className="inline-block mt-4 text-[#1b5cb8] hover:text-[#3b82f6] text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
              >
                View Cart
              </button>
            </div>
          )}

          <Suspense fallback={<div className="mt-auto h-14" />}>
            <OrderTracker />
          </Suspense>
        </div>

        {/* Contact Us Section */}
        <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm flex flex-col">
          <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center mb-6">
            <MessageSquare size={24} strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-light text-[#1b5cb8] mb-2">Contact Us</h2>
          <p className="text-gray-500 font-light mb-8">
            Have a question about a product or need technical support? Send us a message.
          </p>

          <ContactForm />
        </div>

      </div>

      {/* FAQ Quick Links */}
      <div className="w-full max-w-4xl mx-auto px-4 md:px-12 mb-32 relative z-20 text-center">
        <h3 className="text-gray-800 text-2xl font-light mb-8">Common Questions</h3>
        <FaqAccordion />
      </div>

      <Footer />
    </main>
  );
}
