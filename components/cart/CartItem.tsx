"use client";

import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { CartItem as CartItemType } from "@/types/cart";
import { formatPrice } from "@/lib/format";
import { getItemSubtotal } from "@/lib/cart";
import QuantitySelector from "@/components/product/QuantitySelector";
import { useCart } from "@/components/cart/CartProvider";

export default function CartItem({ item }: { item: CartItemType }) {
  const { setQuantity, removeItem } = useCart();
  const variantLabel = Object.values(item.selectedVariants).join(" / ");

  return (
    <div className="flex gap-4 items-start py-5 border-b border-gray-100 last:border-0">
      <Link
        href={`/products/${item.slug}`}
        className={`relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 ${item.image.src ? "" : item.image.color}`}
        aria-label={item.name}
      >
        {item.image.src && (
          <Image src={item.image.src} alt={item.image.alt} fill sizes="80px" className="object-cover" />
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/products/${item.slug}`}
              className="text-gray-800 font-medium hover:text-[#3b82f6] transition-colors line-clamp-1"
            >
              {item.name}
            </Link>
            {variantLabel && <p className="text-gray-400 text-xs mt-0.5">{variantLabel}</p>}
          </div>
          <button
            type="button"
            onClick={() => removeItem(item.productId, item.selectedVariants)}
            aria-label={`Remove ${item.name} from cart`}
            className="text-gray-400 hover:text-red-500 transition-colors p-1 -m-1 rounded focus-visible:outline-2 focus-visible:outline-red-500"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        <div className="flex items-center justify-between mt-3">
          <QuantitySelector
            quantity={item.quantity}
            onChange={(q) => setQuantity(item.productId, item.selectedVariants, q)}
          />
          <span className="text-gray-800 font-semibold text-sm">{formatPrice(getItemSubtotal(item))}</span>
        </div>
      </div>
    </div>
  );
}
