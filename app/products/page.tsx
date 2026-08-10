import { Suspense } from "react";
import ShopPageClient from "@/components/product/ShopPageClient";
import { ProductGridSkeleton } from "@/components/shared/LoadingSkeleton";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="relative w-full pt-48 pb-16 min-h-screen">
          <div className="w-full max-w-7xl mx-auto px-4 md:px-12 relative z-20">
            <ProductGridSkeleton />
          </div>
        </main>
      }
    >
      <ShopPageClient />
    </Suspense>
  );
}
