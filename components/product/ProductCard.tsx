"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Headphones, Zap, Eye } from "lucide-react";
import { Product } from "@/types/product";
import PriceDisplay from "@/components/product/PriceDisplay";
import RatingStars from "@/components/shared/RatingStars";
import WishlistButton from "@/components/product/WishlistButton";
import QuickViewModal from "@/components/product/QuickViewModal";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getStockStatus, resolveVariantLabels } from "@/lib/products";

const CATEGORY_ICON = {
  Headphones: Headphones,
  Earbuds: Headphones,
  Accessories: Zap,
} as const;

const BADGE_STYLES: Record<NonNullable<Product["badge"]>, string> = {
  New: "text-[#3b82f6]",
  Bestseller: "text-[#f59e0b]",
  "Limited Edition": "text-[#8b5cf6]",
};

function defaultVariants(product: Product): Record<string, string> {
  const selected: Record<string, string> = {};
  for (const group of product.variants) {
    if (group.options[0]) selected[group.name] = group.options[0].value;
  }
  return selected;
}

export default function ProductCard({
  product,
  wishlistMode,
}: {
  product: Product;
  /** Swaps "Add to Cart" for a "Move to Cart" action that also removes the item from the wishlist. */
  wishlistMode?: boolean;
}) {
  const { addItem } = useCart();
  const { toggleWishlist } = useWishlist();
  const Icon = CATEGORY_ICON[product.category];
  const stockStatus = getStockStatus(product.stock);
  const outOfStock = !stockStatus.inStock;
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  return (
    <div className="h-full bg-white rounded-[2rem] p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col group">
      {quickViewOpen && <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />}
      <Link href={`/products/${product.slug}`} className="block">
        <div
          className={`w-full aspect-square rounded-[1.5rem] ${product.images[0]?.color ?? "bg-gray-100"} mb-6 flex items-center justify-center relative overflow-hidden`}
        >
          {outOfStock ? (
            <div className="absolute top-4 left-4 bg-gray-900/80 backdrop-blur-md px-3 py-1 rounded-full z-10">
              <span className="text-white text-[10px] font-bold tracking-widest uppercase">Sold Out</span>
            </div>
          ) : (
            product.badge && (
              <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full z-10">
                <span className={`${BADGE_STYLES[product.badge]} text-[10px] font-bold tracking-widest uppercase`}>
                  {product.badge}
                </span>
              </div>
            )
          )}
          <WishlistButton
            productId={product.id}
            productName={product.name}
            size={16}
            className="absolute top-4 right-4 z-10 w-9 h-9"
          />
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewOpen(true);
            }}
            aria-label={`Quick view ${product.name}`}
            className="absolute top-16 right-4 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <Eye size={16} className="text-gray-500" strokeWidth={1.75} />
          </button>
          {product.images[0]?.src ? (
            <Image
              src={product.images[0].src}
              alt={product.images[0].alt}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <Icon
              className="text-black/10 group-hover:scale-110 group-hover:text-black/15 transition-transform duration-500"
              size={72}
              strokeWidth={1}
              aria-hidden="true"
            />
          )}
        </div>
      </Link>

      <div className="flex flex-col flex-grow justify-between">
        <div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="text-xl md:text-2xl font-light text-[#1b5cb8] mb-2 hover:text-[#3b82f6] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-gray-500 text-sm font-light leading-relaxed mb-3 line-clamp-2">
            {product.shortDescription}
          </p>
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        </div>
        <div className="flex flex-col gap-3 mt-4">
          <div className="flex items-center justify-between gap-2">
            <PriceDisplay price={product.price} originalPrice={product.originalPrice} size="sm" />
            <span className={`text-xs font-medium whitespace-nowrap ${stockStatus.colorClass}`}>
              {stockStatus.label}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="text-[#1b5cb8] hover:text-[#3b82f6] text-sm font-medium px-4 py-2 rounded-full transition-colors border border-gray-100 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
            >
              View
            </Link>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                addItem(product, 1, resolveVariantLabels(product, defaultVariants(product)));
                if (wishlistMode) toggleWishlist(product.id);
              }}
              className="bg-[#1b5cb8] hover:bg-[#3b82f6] disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b5cb8]"
            >
              {wishlistMode ? "Move to Cart" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
