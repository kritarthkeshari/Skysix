"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/shared/Footer";
import SectionHeading from "@/components/shared/SectionHeading";
import ProductFilters, { SortOption } from "@/components/product/ProductFilters";
import ProductGrid from "@/components/product/ProductGrid";
import { Product, ProductCategory } from "@/types/product";

interface ShopPageClientProps {
  products: Product[];
  categories: ProductCategory[];
}

export default function ShopPageClient({ products, categories }: ShopPageClientProps) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const priceCeiling = Math.ceil(Math.max(1, ...products.map((p) => p.price)) / 10) * 10;

  function isProductCategory(value: string | null): value is ProductCategory {
    return categories.includes(value as ProductCategory);
  }

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ProductCategory | "All">(
    isProductCategory(categoryParam) ? categoryParam : "All"
  );
  const [maxPrice, setMaxPrice] = useState(priceCeiling);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = products.filter((product) => {
      const matchesSearch =
        !query || product.name.toLowerCase().includes(query) || product.shortDescription.toLowerCase().includes(query);
      const matchesCategory = category === "All" || product.category === category;
      const matchesPrice = product.price <= maxPrice;
      return matchesSearch && matchesCategory && matchesPrice;
    });

    switch (sortBy) {
      case "price-asc":
        return result.sort((a, b) => a.price - b.price);
      case "price-desc":
        return result.sort((a, b) => b.price - a.price);
      case "popularity":
        return result.sort((a, b) => b.popularity - a.popularity);
      case "newest":
      default:
        return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }, [products, search, category, maxPrice, sortBy]);

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <SectionHeading
        title="Our Lineup"
        description="Discover the tools designed to elevate your listening experience and silence your world."
      />

      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 relative z-20">
        <ProductFilters
          search={search}
          onSearchChange={setSearch}
          categories={categories}
          selectedCategory={category}
          onCategoryChange={setCategory}
          maxPrice={maxPrice}
          priceCeiling={priceCeiling}
          onMaxPriceChange={setMaxPrice}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        <ProductGrid products={filtered} />
      </div>

      <Footer />
    </main>
  );
}
