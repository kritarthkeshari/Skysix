import { Product } from "@/types/product";
import SectionHeading from "@/components/shared/SectionHeading";
import ProductGrid from "@/components/product/ProductGrid";

export default function RelatedProducts({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 mt-24 md:mt-32 relative z-20">
      <SectionHeading eyebrow="You Might Also Like" title="Complete the set" align="left" />
      <ProductGrid products={products} />
    </div>
  );
}
