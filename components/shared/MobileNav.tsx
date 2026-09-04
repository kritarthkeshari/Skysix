"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid, User, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useAuth } from "@/components/auth/AuthProvider";

export default function MobileNav() {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const { user } = useAuth();

  const navItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Shop", href: "/products", icon: Grid },
    { name: "Account", href: user ? "/account" : "/login", icon: User },
  ];

  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      id="site-bottom-nav"
      className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white/90 backdrop-blur-md border border-white/20 z-50 md:hidden rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
    >
      <div className="flex items-center justify-around py-3 px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center gap-1 transition-colors ${isActive ? "text-[#3b82f6]" : "text-gray-400 hover:text-[#3b82f6]"}`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] ${isActive ? "font-bold" : "font-medium"}`}>{item.name}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} item${itemCount === 1 ? "" : "s"}` : ""}`}
          className="relative flex flex-col items-center gap-1 text-gray-400 hover:text-[#3b82f6] transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] rounded-lg"
        >
          <ShoppingBag size={20} strokeWidth={2} />
          {itemCount > 0 && (
            <span className="absolute -top-1 -right-2 bg-[#3b82f6] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {itemCount > 9 ? "9+" : itemCount}
            </span>
          )}
          <span className="text-[10px] font-medium">Cart</span>
        </button>
      </div>
    </div>
  );
}
