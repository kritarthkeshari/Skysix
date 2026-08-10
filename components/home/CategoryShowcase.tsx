import Link from "next/link";
import { Headphones, Zap } from "lucide-react";
import { ProductCategory } from "@/types/product";

const CATEGORY_CONFIG: Record<ProductCategory, { icon: typeof Headphones; color: string }> = {
  Headphones: { icon: Headphones, color: "bg-[#d5e2f2]" },
  Earbuds: { icon: Headphones, color: "bg-[#f0ece1]" },
  Accessories: { icon: Zap, color: "bg-[#e2d5c4]" },
};

export default function CategoryShowcase({ categories }: { categories: ProductCategory[] }) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      <div className="mb-12 text-center md:text-left">
        <span className="text-[#3b82f6] text-xs font-bold tracking-widest uppercase mb-3 block">Shop by Category</span>
        <h2 className="text-[#1b5cb8] text-3xl sm:text-4xl md:text-5xl font-light leading-tight tracking-tight">
          Find your fit
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {categories.map((category) => {
          const { icon: Icon, color } = CATEGORY_CONFIG[category];
          return (
            <Link
              key={category}
              href={`/products?category=${encodeURIComponent(category)}`}
              className={`group relative rounded-[2rem] p-8 md:p-10 h-48 md:h-56 flex flex-col justify-between overflow-hidden ${color} hover:shadow-xl transition-shadow duration-300`}
            >
              <Icon
                size={56}
                strokeWidth={1}
                className="text-black/15 group-hover:scale-110 group-hover:text-black/20 transition-transform duration-500"
                aria-hidden="true"
              />
              <span className="text-gray-800 text-xl font-medium">{category}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
