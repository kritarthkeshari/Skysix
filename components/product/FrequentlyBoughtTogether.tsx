"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Product } from "@/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { formatPrice } from "@/lib/format";
import { resolveVariantLabels } from "@/lib/products";

function defaultVariants(product: Product): Record<string, string> {
  const selected: Record<string, string> = {};
  for (const group of product.variants) {
    if (group.options[0]) selected[group.name] = group.options[0].value;
  }
  return selected;
}

export default function FrequentlyBoughtTogether({ products }: { products: Product[] }) {
  const { addItem } = useCart();
  const [selected, setSelected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(products.map((p) => [p.id, true]))
  );

  if (products.length === 0) return null;

  const chosen = products.filter((p) => selected[p.id] !== false);
  const bundleTotal = chosen.reduce((sum, p) => sum + p.price, 0);

  function toggle(id: string) {
    setSelected((prev) => ({ ...prev, [id]: prev[id] === false }));
  }

  function handleAddAll() {
    chosen.forEach((p) => addItem(p, 1, resolveVariantLabels(p, defaultVariants(p))));
  }

  return (
    <div className="mt-10 rounded-2xl border border-gray-100 bg-gray-50/60 p-5 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-medium text-gray-800 mb-5">
        <ShoppingCart size={20} className="text-[#3b82f6]" strokeWidth={1.75} aria-hidden="true" />
        Frequently Bought Together
      </h2>

      <div className="flex flex-col divide-y divide-gray-100">
        {products.map((p) => {
          const isSelected = selected[p.id] !== false;
          const thumb = p.images[0];
          return (
            <div key={p.id} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggle(p.id)}
                aria-label={`Include ${p.name} in bundle`}
                className="w-4 h-4 shrink-0 rounded border-gray-300 accent-[#1b5cb8] focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
              />
              <Link href={`/products/${p.slug}`} className="flex items-center gap-3 flex-1 min-w-0 group">
                <div className="relative w-14 h-14 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                  {thumb?.src ? (
                    <Image src={thumb.src} alt={thumb.alt} fill sizes="56px" className="object-cover" />
                  ) : (
                    <div className={`w-full h-full ${thumb?.color ?? "bg-gray-100"}`} />
                  )}
                </div>
                <span
                  className={`text-sm font-medium truncate group-hover:underline underline-offset-4 ${
                    isSelected ? "text-gray-800" : "text-gray-400"
                  }`}
                >
                  {p.name}
                </span>
              </Link>
              <span className={`text-sm font-medium shrink-0 ${isSelected ? "text-gray-800" : "text-gray-400"}`}>
                {formatPrice(p.price)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
        <span className="text-sm text-gray-500">
          Total for {chosen.length} item{chosen.length === 1 ? "" : "s"}:{" "}
          <span className="text-base font-semibold text-gray-800">{formatPrice(bundleTotal)}</span>
        </span>
        <button
          type="button"
          disabled={chosen.length === 0}
          onClick={handleAddAll}
          className="sm:ml-auto w-full sm:w-auto bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 text-white text-sm font-medium py-3 px-6 rounded-full transition-colors"
        >
          Add {chosen.length > 0 ? `${chosen.length} ` : ""}to Cart
        </button>
      </div>
    </div>
  );
}
