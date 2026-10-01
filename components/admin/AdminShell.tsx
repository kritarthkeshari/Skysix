"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Boxes,
  FolderTree,
  ShoppingCart,
  Users,
  Ticket,
  Image as ImageIcon,
  Star,
  Mail,
  FileText,
  Truck,
  Wallet,
  LogOut,
  Menu,
  X,
  Home,
  Info,
  Newspaper,
  ShieldCheck,
} from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import ConfirmProvider from "@/components/admin/ConfirmProvider";
import NotificationsBell from "@/components/admin/NotificationsBell";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/warranty-claims", label: "Warranty Claims", icon: ShieldCheck },
  { href: "/admin/pages", label: "CMS Pages", icon: FileText },
  { href: "/admin/blog", label: "Blog", icon: Newspaper },
  { href: "/admin/homepage", label: "Homepage", icon: Home },
  { href: "/admin/about", label: "About Page", icon: Info },
  { href: "/admin/contact", label: "Contact Us", icon: Mail },
  { href: "/admin/settings", label: "Shipping & Tax", icon: Truck },
];

export default function AdminShell({ adminName, children }: { adminName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 h-screen w-64 bg-white border-r border-gray-100 flex flex-col z-40 transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-6">
          <Link href="/admin" className="flex items-center">
            <img src="/logo.png" alt="SKYXIS" className="h-8 object-contain" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-gray-400"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto scrollbar-hide px-3 flex flex-col gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active ? "bg-blue-50 text-[#1b5cb8]" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <Icon size={18} strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="px-3 py-4 border-t border-gray-100 flex flex-col gap-1">
          <div className="px-4 py-2 text-xs text-gray-400">Signed in as</div>
          <div className="px-4 pb-2 text-sm font-medium text-gray-700 truncate">{adminName}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={18} strokeWidth={1.75} />
            Log Out
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        />
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <header className="flex items-center justify-between px-4 lg:px-8 py-4 bg-white border-b border-gray-100">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden text-gray-500"
          >
            <Menu size={22} />
          </button>
          <div className="lg:hidden flex items-center">
            <img src="/logo.png" alt="SKYXIS ADMIN" className="h-6 object-contain" />
          </div>
          <span className="hidden lg:block" />
          <NotificationsBell />
        </header>
        <main className="p-4 md:p-8 max-w-7xl mx-auto">
          <ConfirmProvider>{children}</ConfirmProvider>
        </main>
      </div>
    </div>
  );
}
