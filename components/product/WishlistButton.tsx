"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/WishlistProvider";

export default function WishlistButton({
  productId,
  productName,
  size = 18,
  className = "",
}: {
  productId: string;
  productName: string;
  size?: number;
  className?: string;
}) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-pressed={wishlisted}
      aria-label={wishlisted ? `Remove ${productName} from wishlist` : `Add ${productName} to wishlist`}
      className={`flex items-center justify-center rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${className}`}
    >
      <Heart
        size={size}
        className={wishlisted ? "text-red-500" : "text-gray-500"}
        fill={wishlisted ? "currentColor" : "none"}
        strokeWidth={1.75}
      />
    </button>
  );
}
