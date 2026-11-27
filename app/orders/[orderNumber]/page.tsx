"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, PackageSearch } from "lucide-react";
import Footer from "@/components/shared/Footer";
import OrderPanel from "@/components/support/OrderPanel";
import { Order, getOrderByNumber } from "@/lib/orders";

export default function OrderDetailPage() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = decodeURIComponent(params.orderNumber);
  const [order, setOrder] = useState<Order | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    getOrderByNumber(orderNumber)
      .then((found) => active && setOrder(found))
      .catch(() => active && setOrder(null));
    return () => {
      active = false;
    };
  }, [orderNumber]);

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <div className="w-full max-w-2xl mx-auto px-4 relative z-20">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white mb-6"
        >
          <ArrowLeft size={16} strokeWidth={1.75} /> Back to My Orders
        </Link>

        <div className="bg-white rounded-[2rem] p-8 md:p-10 shadow-sm">
          <h1 className="text-[#1b5cb8] text-2xl md:text-3xl font-light mb-6">Order details</h1>

          {order === undefined && <p className="text-gray-400 text-sm">Loading your order…</p>}

          {order === null && (
            <div className="flex items-start gap-3 bg-amber-50 text-amber-700 rounded-2xl px-5 py-4">
              <PackageSearch size={20} className="shrink-0 mt-0.5" strokeWidth={1.75} />
              <p className="text-sm">
                We couldn&apos;t find that order, or it doesn&apos;t belong to your account.{" "}
                <Link href="/account" className="font-medium underline underline-offset-2">
                  View your orders
                </Link>
                .
              </p>
            </div>
          )}

          {order && <OrderPanel order={order} onOrderChange={setOrder} />}
        </div>
      </div>
      <Footer />
    </main>
  );
}
