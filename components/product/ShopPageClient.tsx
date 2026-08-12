"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/shared/Footer";
import SectionHeading from "@/components/shared/SectionHeading";
import ProductFilters, { AvailabilityFilter, SortOption } from "@/components/product/ProductFilters";
import ProductGrid from "@/components/product/ProductGrid";
import { getStockStatus } from "@/lib/products";
import { Product, ProductCategory } from "@/types/product";

interface ShopPageClientProps {
  products: Product[];
  categories: ProductCategory[];
}

export default function ShopPageClient({ products, categories }: ShopPageClientProps) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search");
  const priceCeiling = Math.ceil(Math.max(1, ...products.map((p) => p.price)) / 10) * 10;

  function isProductCategory(value: string | null): value is ProductCategory {
    return categories.includes(value as ProductCategory);
  }

  const [search, setSearch] = useState(searchParam ?? "");
  const [category, setCategory] = useState<ProductCategory | "All">(
    isProductCategory(categoryParam) ? categoryParam : "All"
  );
  const [subCategory, setSubCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [minRating, setMinRating] = useState(0);
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [maxPrice, setMaxPrice] = useState(priceCeiling);
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedVariantFilters, setSelectedVariantFilters] = useState<Record<string, string>>({});

  const subCategories = useMemo(
    () => Array.from(new Set(products.map((p) => p.subCategory).filter((s): s is string => Boolean(s)))),
    [products]
  );
  const brands = useMemo(() => Array.from(new Set(products.map((p) => p.brand))), [products]);

  // e.g. { Color: ["Black", "White"] } — every variant group/option combination across the catalogue.
  const variantOptions = useMemo(() => {
    const groups = new Map<string, Set<string>>();
    for (const product of products) {
      for (const group of product.variants) {
        const values = groups.get(group.name) ?? new Set<string>();
        for (const option of group.options) values.add(option.label);
        groups.set(group.name, values);
      }
    }
    return Object.fromEntries(Array.from(groups.entries()).map(([name, values]) => [name, Array.from(values)]));
  }, [products]);

  function handleVariantFilterChange(group: string, value: string) {
    setSelectedVariantFilters((prev) => ({ ...prev, [group]: value }));
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.shortDescription.toLowerCase().includes(query) ||
        product.variants.some((g) => g.options.some((o) => o.label.toLowerCase().includes(query)));
      const matchesCategory = category === "All" || product.category === category;
      const matchesSubCategory = subCategory === "All" || product.subCategory === subCategory;
      const matchesBrand = brand === "All" || product.brand === brand;
      const matchesRating = product.rating >= minRating;
      const matchesAvailability =
        availability === "all" || (availability === "in_stock") === getStockStatus(product.stock).inStock;
      const matchesPrice = product.price <= maxPrice;
      const matchesVariants = Object.entries(selectedVariantFilters).every(([group, value]) => {
        if (value === "All" || !value) return true;
        return product.variants.some((g) => g.name === group && g.options.some((o) => o.label === value));
      });
      return (
        matchesSearch &&
        matchesCategory &&
        matchesSubCategory &&
        matchesBrand &&
        matchesRating &&
        matchesAvailability &&
        matchesPrice &&
        matchesVariants
      );
    });

    switch (sortBy) {
      case "price-asc":
        return result.sort((a, b) => a.price - b.price);
      case "price-desc":
        return result.sort((a, b) => b.price - a.price);
      case "popularity":
        return result.sort((a, b) => b.popularity - a.popularity);
      case "rating":
        return result.sort((a, b) => b.rating - a.rating);
      case "newest":
      default:
        return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }, [
    products,
    search,
    category,
    subCategory,
    brand,
    minRating,
    availability,
    maxPrice,
    sortBy,
    selectedVariantFilters,
  ]);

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
          subCategories={subCategories}
          selectedSubCategory={subCategory}
          onSubCategoryChange={setSubCategory}
          brands={brands}
          selectedBrand={brand}
          onBrandChange={setBrand}
          minRating={minRating}
          onMinRatingChange={setMinRating}
          availability={availability}
          onAvailabilityChange={setAvailability}
          maxPrice={maxPrice}
          priceCeiling={priceCeiling}
          onMaxPriceChange={setMaxPrice}
          sortBy={sortBy}
          onSortChange={setSortBy}
          variantOptions={variantOptions}
          selectedVariantFilters={selectedVariantFilters}
          onVariantFilterChange={handleVariantFilterChange}
        />

        <ProductGrid products={filtered} />
      </div>

      <Footer />
    </main>
  );
}
