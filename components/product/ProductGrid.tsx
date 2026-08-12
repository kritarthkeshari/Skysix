import { PackageSearch } from "lucide-react";
import { Product } from "@/types/product";
import ProductCard from "@/components/product/ProductCard";
import EmptyState from "@/components/shared/EmptyState";

export default function ProductGrid({
  products,
  wishlistMode,
}: {
  products: Product[];
  /** Swaps "Add to Cart" for a "Move to Cart" action that also removes the item from the wishlist. */
  wishlistMode?: boolean;
}) {
  if (products.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="No products match your filters"
        description="Try widening your price range or clearing a filter to see more of the lineup."
      />
    );
  }

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} wishlistMode={wishlistMode} />
      ))}
    </div>
  );
}
