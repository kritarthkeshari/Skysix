"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductModelViewer from "@/components/canvas/ProductModelViewer";
import { Product } from "@/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { getStockStatus, resolveVariantLabels } from "@/lib/products";

function defaultVariants(product: Product): Record<string, string> {
  const selected: Record<string, string> = {};
  for (const group of product.variants) {
    if (group.options[0]) selected[group.name] = group.options[0].value;
  }
  return selected;
}

// Model scale/position are tuned per glb asset, not product data — kept alongside the
// product slug they apply to rather than invented from nothing.
const VIEWER_TUNING: Record<string, { scale: number; position: [number, number, number]; textColor: string }> = {
  "skyxis-pulse": { scale: 0.8, position: [0, -0.2, 0], textColor: "text-[#3b82f6]" },
  "skyxis-buds": { scale: 2, position: [0, -0.5, 0], textColor: "text-[#8b5cf6]" },
};

export default function SpecsViewer({ products }: { products: Product[] }) {
  const [selectedSlug, setSelectedSlug] = useState(products[0]?.slug);
  const { addItem } = useCart();

  const product = products.find((p) => p.slug === selectedSlug) ?? products[0];
  if (!product) return null;

  const tuning = VIEWER_TUNING[product.slug] ?? { scale: 1, position: [0, 0, 0], textColor: "text-[#3b82f6]" };
  const stockStatus = getStockStatus(product.stock);

  return (
    <main className="relative w-full min-h-screen pt-32 pb-16 px-4 md:px-12 flex flex-col">
      <div className="w-full max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-shadow group self-start"
        >
          <span className="text-gray-700 text-sm font-medium">Back to main page</span>
          <div className="w-6 h-6 rounded-full bg-[#8fbbf5] flex items-center justify-center text-white group-hover:bg-[#3b82f6] transition-colors">
            <ArrowLeft size={14} strokeWidth={2.5} />
          </div>
        </Link>

        <div className="bg-white/50 backdrop-blur-md p-1.5 rounded-full flex items-center shadow-sm self-start md:self-auto border border-white/40">
          {products.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              aria-pressed={selectedSlug === p.slug}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
                selectedSlug === p.slug
                  ? `${(VIEWER_TUNING[p.slug] ?? tuning).textColor.replace("text-", "bg-")} text-white shadow-md`
                  : "text-gray-600 hover:bg-white/50"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row flex-grow gap-8 lg:gap-16 items-stretch">
        <div className="w-full lg:w-1/2 relative min-h-[400px] lg:min-h-full rounded-[2rem] flex items-center justify-center">
          {product.modelPath && (
            <ProductModelViewer modelPath={product.modelPath} scale={tuning.scale} position={tuning.position} />
          )}
        </div>

        <div className="w-full lg:w-1/2 flex items-center justify-center">
          <div className="bg-white rounded-[2rem] p-8 md:p-12 w-full shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h2 className={`${tuning.textColor} text-3xl font-light text-center mb-2 transition-colors duration-300`}>
              {product.name}
            </h2>
            <p className="text-gray-400 text-center mb-2 text-sm font-medium tracking-widest uppercase">
              Technical Specifications
            </p>
            <p className={`text-center mb-8 text-sm font-medium ${stockStatus.colorClass}`}>{stockStatus.label}</p>

            <div className="flex flex-col mb-8">
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0"
                >
                  <span
                    className={`${tuning.textColor} text-base md:text-lg font-light transition-colors duration-300`}
                  >
                    {spec.label}
                  </span>
                  <span className="text-gray-500 text-sm md:text-base font-light text-right max-w-[50%]">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/products/${product.slug}`}
                className="flex-1 text-center bg-white border-2 border-[#1b5cb8] text-[#1b5cb8] hover:bg-blue-50 font-medium py-3 rounded-full transition-colors"
              >
                View Product
              </Link>
              <button
                type="button"
                disabled={!stockStatus.inStock}
                onClick={() => addItem(product, 1, resolveVariantLabels(product, defaultVariants(product)))}
                className="flex-1 bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 rounded-full transition-colors"
              >
                {stockStatus.inStock ? "Add to Cart" : "Out of Stock"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
