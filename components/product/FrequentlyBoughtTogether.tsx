"use client";

import Link from "next/link";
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
  if (products.length === 0) return null;

  const bundleTotal = products.reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="mt-10">
      <h2 className="text-lg font-medium text-gray-800 mb-4">Frequently Bought Together</h2>
      <div className="flex flex-col gap-3">
        {products.map((p) => (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className="flex items-center justify-between gap-3 bg-gray-50 rounded-2xl p-4 hover:bg-gray-100 transition-colors"
          >
            <span className="text-sm font-medium text-gray-800">{p.name}</span>
            <span className="text-sm text-gray-600 shrink-0">{formatPrice(p.price)}</span>
          </Link>
        ))}
      </div>
      <button
        type="button"
        onClick={() => products.forEach((p) => addItem(p, 1, resolveVariantLabels(p, defaultVariants(p))))}
        className="mt-4 w-full bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium py-3 rounded-full transition-colors"
      >
        Add All to Cart · {formatPrice(bundleTotal)}
      </button>
    </div>
  );
}
