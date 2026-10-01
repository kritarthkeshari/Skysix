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
    <div id="site-navbar" className="fixed top-0 left-0 w-full z-50 bg-white border-b border-gray-100 shadow-sm">
      <nav className="max-w-[1400px] mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <img src={logoUrl || "/logo.png"} alt="SKYXIS" className="h-10 object-contain" />
        </Link>

        {/* Search Bar */}
        <div className="hidden lg:flex flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={16} className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search for headphones, earbuds, accessories..."
              className="w-full pl-10 pr-4 py-2 bg-gray-100/80 border-none rounded-full text-sm focus:ring-2 focus:ring-[#3b82f6] outline-none"
              onClick={openSearch}
              readOnly
            />
          </div>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-800">
          <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <Link href="/products" className="hover:text-blue-600 transition-colors flex items-center gap-1">
            Shop <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </Link>
          <Link href="/about" className="hover:text-blue-600 transition-colors">About</Link>
          <Link href="/blog" className="hover:text-blue-600 transition-colors">Blog</Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 md:gap-5 ml-auto md:ml-8">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search products"
            className="lg:hidden text-gray-600 hover:text-gray-900 transition-colors p-1"
          >
            <Search size={20} strokeWidth={1.75} />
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
