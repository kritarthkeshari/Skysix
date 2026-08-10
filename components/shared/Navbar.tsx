import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function Navbar() {
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-50">
      <nav className="bg-white/90 backdrop-blur-md shadow-lg rounded-full px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <span className="text-[#2b5ba3] font-bold text-2xl tracking-widest font-sans">
            SKYXIS
          </span>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-700">
          <Link href="/" className="hover:text-blue-600 transition-colors">Home</Link>
          <Link href="/products" className="hover:text-blue-600 transition-colors flex items-center gap-1">
            Products
            <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
          <Link href="/about" className="hover:text-blue-600 transition-colors">About Us</Link>
          <Link href="/blog" className="hover:text-blue-600 transition-colors">Blog</Link>
          <Link href="/support" className="hover:text-blue-600 transition-colors">Support</Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <Link href="/support" className="text-gray-500 hover:text-gray-800 transition-colors">
            <ShoppingBag size={20} strokeWidth={1.5} />
          </Link>
          <Link href="/support" className="bg-[#3b82f6] hover:bg-blue-600 text-white text-xs md:text-sm font-medium px-4 md:px-5 py-2 rounded-full transition-colors whitespace-nowrap">
            Contact Us
          </Link>
        </div>
      </nav>
    </div>
  );
}
