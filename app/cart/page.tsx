"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import Footer from "@/components/shared/Footer";
import SectionHeading from "@/components/shared/SectionHeading";
import EmptyState from "@/components/shared/EmptyState";
import CartItem from "@/components/cart/CartItem";
import OrderSummary from "@/components/cart/OrderSummary";
import { useCart } from "@/components/cart/CartProvider";

export default function CartPage() {
  const { items } = useCart();

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <SectionHeading title="Your Cart" description="Review your items before checking out." />

      <div className="w-full max-w-5xl mx-auto px-4 md:px-12 relative z-20">
        {items.length === 0 ? (
          <div className="bg-white rounded-[2rem] shadow-sm">
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is empty"
              description="Browse the lineup and add something you'll love."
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
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white rounded-[2rem] px-6 md:px-8 shadow-sm">
              {items.map((item) => (
                <CartItem key={`${item.productId}-${JSON.stringify(item.selectedVariants)}`} item={item} />
              ))}
            </div>

            <div className="lg:col-span-1 flex flex-col gap-4">
              <OrderSummary
                cta={
                  <Link
                    href="/checkout"
                    className="block w-full text-center bg-[#1b5cb8] hover:bg-[#3b82f6] text-white font-medium py-3.5 rounded-full transition-colors"
                  >
                    Proceed to Checkout
                  </Link>
                }
              />
              <Link
                href="/products"
                className="text-center text-[#1b5cb8] hover:text-[#3b82f6] text-sm font-medium py-2 transition-colors"
              >
                &larr; Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
