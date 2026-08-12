"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { Product } from "@/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { getEffectivePrice, getStockStatus, resolveVariantLabels } from "@/lib/products";
import PriceDisplay from "@/components/product/PriceDisplay";
import RatingStars from "@/components/shared/RatingStars";

export default function QuickViewModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addItem } = useCart();
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const group of product.variants) {
      if (group.options[0]) initial[group.name] = group.options[0].value;
    }
    return initial;
  });
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const stockStatus = getStockStatus(product.stock);
  const effectivePrice = getEffectivePrice(product, selectedVariants);

  return (
    <div className="fixed inset-0 z-70">
      <button
        type="button"
        aria-label="Close quick view"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view: ${product.name}`}
          className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-6 p-6"
        >
          <div
            className={`relative aspect-square rounded-2xl ${product.images[0]?.color ?? "bg-gray-100"} overflow-hidden`}
          >
            {product.images[0]?.src && (
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt}
                fill
                sizes="50vw"
                className="object-cover"
              />
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-gray-500 hover:text-gray-800"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-col">
            <h2 className="text-2xl font-light text-[#1b5cb8] mb-2">{product.name}</h2>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={14} />
            <p className="text-gray-500 text-sm font-light leading-relaxed mt-3 mb-4">{product.shortDescription}</p>
            <PriceDisplay price={effectivePrice} originalPrice={product.originalPrice} size="md" />
            <p className={`mt-2 text-xs font-medium ${stockStatus.colorClass}`}>{stockStatus.label}</p>

            {product.variants.map((group) => (
              <div key={group.name} className="mt-4">
                <span className="block text-xs font-medium text-gray-600 mb-2">{group.name}</span>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selectedVariants[group.name] === option.value}
                      onClick={() => setSelectedVariants((prev) => ({ ...prev, [group.name]: option.value }))}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        selectedVariants[group.name] === option.value
                          ? "border-[#1b5cb8] bg-[#1b5cb8] text-white"
                          : "border-gray-200 text-gray-600"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                disabled={!stockStatus.inStock}
                onClick={() => {
                  addItem(product, 1, resolveVariantLabels(product, selectedVariants), effectivePrice);
                  setJustAdded(true);
                  window.setTimeout(() => setJustAdded(false), 1500);
                }}
                className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-3 rounded-full transition-colors"
              >
                {justAdded ? "Added ✓" : "Add to Cart"}
              </button>
              <Link
                href={`/products/${product.slug}`}
                onClick={onClose}
                className="text-center text-[#1b5cb8] hover:text-[#3b82f6] text-sm font-medium py-2"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
