"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, ShoppingBag, User, Search } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSearchOverlay } from "@/components/shared/SearchProvider";
import { getStoreSettings } from "@/lib/api/settings";
import FallbackImage from "@/components/shared/FallbackImage";

export default function Navbar() {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const { productIds } = useWishlist();
  const { user } = useAuth();
  const { open: openSearch } = useSearchOverlay();
  const [logoUrl, setLogoUrl] = useState("");

  useEffect(() => {
    getStoreSettings()
      .then((s) => setLogoUrl(s.logoUrl))
      .catch(() => {});
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <div id="site-navbar" className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-50">
      <nav className="bg-white/70 backdrop-blur-xl border border-white/60 shadow-lg shadow-black/5 rounded-full px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="relative w-9 h-9 shrink-0">
            {/* Icon-only crop of the brand mark (the full lockup with wordmark is used in the footer) — reads cleanly at navbar size. */}
            <FallbackImage
              src={logoUrl || "/logo-mark.png"}
              alt=""
              className="w-full h-full object-contain"
              iconSize={16}
            />
          </span>
          <span className="text-[#2b5ba3] font-bold text-xl tracking-widest font-sans">SKYXIS</span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-700">
          <Link href="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <Link href="/products" className="hover:text-blue-600 transition-colors">
            Shop
          </Link>
          <Link href="/about" className="hover:text-blue-600 transition-colors">
            About
          </Link>
          <Link href="/blog" className="hover:text-blue-600 transition-colors">
            Blog
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search products"
            className="text-gray-500 hover:text-gray-800 transition-colors p-1 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <Search size={20} strokeWidth={1.5} />
          </button>
          <Link
            href={user ? "/account" : "/login"}
            aria-label={user ? "Your account" : "Log in"}
            className="relative text-gray-500 hover:text-gray-800 transition-colors p-1 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            {user?.avatarUrl ? (
              <FallbackImage
                src={user.avatarUrl}
                alt=""
                className="w-5 h-5 rounded-full object-cover"
                iconSize={12}
                iconClassName="text-gray-500"
              />
            ) : (
              <User size={20} strokeWidth={1.5} />
            )}
          </Link>
          <Link
            href="/wishlist"
            aria-label={`Wishlist${productIds.length > 0 ? `, ${productIds.length} item${productIds.length === 1 ? "" : "s"}` : ""}`}
            className="relative text-gray-500 hover:text-gray-800 transition-colors p-1 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <Heart size={20} strokeWidth={1.5} />
            {productIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#3b82f6] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {productIds.length > 9 ? "9+" : productIds.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} item${itemCount === 1 ? "" : "s"}` : ""}`}
            className="relative hidden md:block text-gray-500 hover:text-gray-800 transition-colors p-1 focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <ShoppingBag size={20} strokeWidth={1.5} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[#3b82f6] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>
          <Link
            href="/support"
            className="hidden md:inline-block bg-[#3b82f6] hover:bg-blue-600 text-white text-xs md:text-sm font-medium px-4 md:px-5 py-2 rounded-full transition-colors whitespace-nowrap"
          >
            Contact Us
          </Link>
        </div>
      </nav>
    </div>
  );
}
