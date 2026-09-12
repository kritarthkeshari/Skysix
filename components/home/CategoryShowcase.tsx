import Link from "next/link";
import { ArrowRight, CreditCard, Headphones, MessageCircle, ShieldCheck, Truck, Zap } from "lucide-react";
import { ProductCategory } from "@/types/product";

const CATEGORY_CONFIG: Record<ProductCategory, { icon: typeof Headphones; color: string; subtitle: string }> = {
  Headphones: { icon: Headphones, color: "bg-[#d5e2f2]", subtitle: "Immersive audio for every moment." },
  Earbuds: { icon: Headphones, color: "bg-[#f0ece1]", subtitle: "Compact design. Powerful sound." },
  Accessories: { icon: Zap, color: "bg-[#e2d5c4]", subtitle: "Cables, cases, chargers and more." },
};

const TRUST_BADGES = [
  { icon: Truck, title: "Free Shipping", subtitle: "On all orders" },
  { icon: ShieldCheck, title: "1 Year Warranty", subtitle: "Peace of mind" },
  { icon: MessageCircle, title: "24/7 Support", subtitle: "We're here to help" },
  { icon: CreditCard, title: "Secure Payment", subtitle: "100% safe & trusted" },
];

export default function CategoryShowcase({ categories }: { categories: ProductCategory[] }) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      {/* Header: eyebrow + heading + description on the left, actions on the right */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14 text-center md:text-left">
        <div className="max-w-xl mx-auto md:mx-0">
          <span className="text-[#3b82f6] text-xs font-bold tracking-widest uppercase mb-3 block">
            Shop by Category
          </span>
          <h2 className="text-[#1b5cb8] text-3xl sm:text-4xl md:text-5xl font-light leading-tight tracking-tight">
            Find your <span className="font-medium">fit</span>
          </h2>
          <p className="text-gray-500 font-light mt-3 md:mt-4">
            Everything you need to hear the world the way it was meant to sound.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 shrink-0">
          <Link
            href="/products"
            className="bg-[#3b82f6] hover:bg-[#1b5cb8] text-white font-medium px-6 py-3 rounded-full transition-colors whitespace-nowrap"
          >
            Shop Now &rarr;
          </Link>
          <Link
            href="/products"
            className="border border-[#1b5cb8]/30 text-[#1b5cb8] hover:bg-[#1b5cb8]/5 font-medium px-6 py-3 rounded-full transition-colors whitespace-nowrap"
          >
            View All Categories
          </Link>
        </div>
      </div>

      {/* Category cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {categories.map((category) => {
          const { icon: Icon, color, subtitle } = CATEGORY_CONFIG[category];
          return (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              className={`group relative rounded-[2rem] p-8 md:p-10 min-h-[240px] md:min-h-[280px] flex flex-col justify-between overflow-hidden ${color} hover:shadow-xl transition-shadow duration-300`}
            >
              <Icon
                size={40}
                strokeWidth={1.25}
                className="text-black/50 group-hover:scale-110 transition-transform duration-500"
                aria-hidden="true"
              />
              <div>
                <span className="text-gray-800 text-xl font-medium block">{category}</span>
                <span className="text-gray-600/80 text-sm font-light block mt-1 mb-5">{subtitle}</span>
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/10 group-hover:bg-black/20 transition-colors">
                  <ArrowRight
                    size={16}
                    className="text-gray-800 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Trust badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 mt-14 md:mt-16 pt-10 md:pt-12 border-t border-black/5">
        {TRUST_BADGES.map(({ icon: Icon, title, subtitle }) => (
          <div key={title} className="flex items-center gap-3 justify-center md:justify-start text-center md:text-left">
            <Icon size={22} strokeWidth={1.5} className="text-[#3b82f6] shrink-0" aria-hidden="true" />
            <div>
              <p className="text-gray-800 text-sm font-medium">{title}</p>
              <p className="text-gray-500 text-xs font-light">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-center text-gray-400 text-xs font-medium tracking-[0.3em] uppercase mt-12 md:mt-16">
        Audio for a better tomorrow
      </p>
    </div>
  );
}
