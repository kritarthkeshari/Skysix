import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Premium Wireless Headphone",
  description: "Experience silence, experience music, experience everything.",
};

import Navbar from "@/components/shared/Navbar";
import BottomBar from "@/components/shared/BottomBar";
import MobileNav from "@/components/shared/MobileNav";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} font-sans bg-gradient-to-b from-[#6b9eda] via-[#9dbce4] to-[#e6f0fa] min-h-screen bg-fixed text-gray-900 selection:bg-blue-500 selection:text-white overflow-x-hidden pb-16 md:pb-0`}>
        <CartProvider>
          <Navbar />
          <SmoothScroll>{children}</SmoothScroll>
          <BottomBar />
          <MobileNav />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
