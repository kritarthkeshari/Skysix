import { Suspense } from "react";
import ShopPageClient from "@/components/product/ShopPageClient";
import { ProductGridSkeleton } from "@/components/shared/LoadingSkeleton";
import { getAllProducts, getCategories } from "@/lib/server/products";

export const metadata = {
  title: "Shop",
  description: "Browse Skyxis headphones, earbuds, and accessories.",
  alternates: { canonical: "/products" },
};

// Rendered on-demand rather than pre-generated: the catalogue is admin-editable and
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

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
      <ShopPageClient products={products} categories={categories} />
    </Suspense>
  );
}
