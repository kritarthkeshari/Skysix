import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { SearchProvider } from "@/components/shared/SearchProvider";
import SearchOverlay from "@/components/shared/SearchOverlay";
import { SITE_URL } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Skyxis | Premium Wireless Audio", template: "%s | Skyxis" },
  description: "Experience silence, experience music, experience everything.",
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Skyxis",
    type: "website",
  },
};

import Navbar from "@/components/shared/Navbar";
import MobileNav from "@/components/shared/MobileNav";
import BackToTop from "@/components/shared/BackToTop";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.variable} ${fraunces.variable} font-sans bg-gradient-to-b from-[#6b9eda] via-[#9dbce4] to-[#e6f0fa] min-h-screen bg-fixed text-gray-900 selection:bg-blue-500 selection:text-white overflow-x-hidden pb-16 md:pb-0`}
      >
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <SearchProvider>
                <Navbar />
                <SmoothScroll>{children}</SmoothScroll>
                <MobileNav />
                <BackToTop />
                <CartDrawer />
                <SearchOverlay />
              </SearchProvider>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
