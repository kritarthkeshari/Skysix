"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Grid, Users, MessageSquare } from 'lucide-react';

export default function MobileNav() {
  const pathname = usePathname();

  const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Products', href: '/products', icon: Grid },
    { name: 'About Us', href: '/about', icon: Users },
    { name: 'Blog', href: '/blog', icon: MessageSquare },
  ];

  return (
    <div className="fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white/90 backdrop-blur-md border border-white/20 z-50 md:hidden rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
      <div className="flex items-center justify-around py-3 px-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link 
              key={item.name} 
              href={item.href} 
              className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-[#3b82f6]' : 'text-gray-400 hover:text-[#3b82f6]'}`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-medium'}`}>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
