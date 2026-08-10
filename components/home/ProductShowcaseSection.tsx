import Link from "next/link";
import { Product } from "@/types/product";
import ProductGrid from "@/components/product/ProductGrid";

interface ProductShowcaseSectionProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  products: Product[];
}

export default function ProductShowcaseSection({
  eyebrow,
  title,
  description,
  products,
}: ProductShowcaseSectionProps) {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
        <div>
          <span className="text-[#3b82f6] text-xs font-bold tracking-widest uppercase mb-3 block">{eyebrow}</span>
          <h2 className="text-[#1b5cb8] text-3xl sm:text-4xl md:text-5xl font-light leading-tight tracking-tight max-w-xl">
            {title}
          </h2>
          {description && (
            <p className="text-gray-500 text-base md:text-lg font-light mt-4 max-w-xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <Link
          href="/products"
          className="shrink-0 self-start md:self-auto text-[#1b5cb8] hover:text-[#3b82f6] text-sm font-medium border border-white/60 bg-white/40 backdrop-blur-md px-6 py-2.5 rounded-full transition-colors whitespace-nowrap"
        >
          View All
        </Link>
      </div>
      <ProductGrid products={products} />
    </div>
  );
}
