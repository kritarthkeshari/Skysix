"use client";

import { Search } from "lucide-react";
import { ProductCategory } from "@/types/product";
import Dropdown from "@/components/shared/Dropdown";
import { formatPrice } from "@/lib/format";

export type SortOption = "newest" | "popularity" | "price-asc" | "price-desc" | "rating";
export type AvailabilityFilter = "all" | "in_stock" | "out_of_stock";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Newest",
  popularity: "Most Popular",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
  rating: "Highest Rated",
};

const AVAILABILITY_LABELS: Record<AvailabilityFilter, string> = {
  all: "All",
  in_stock: "In Stock",
  out_of_stock: "Out of Stock",
};

interface ProductFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  categories: ProductCategory[];
  selectedCategory: ProductCategory | "All";
  onCategoryChange: (category: ProductCategory | "All") => void;
  subCategories: string[];
  selectedSubCategory: string;
  onSubCategoryChange: (value: string) => void;
  brands: string[];
  selectedBrand: string;
  onBrandChange: (value: string) => void;
  minRating: number;
  onMinRatingChange: (value: number) => void;
  availability: AvailabilityFilter;
  onAvailabilityChange: (value: AvailabilityFilter) => void;
  maxPrice: number;
  priceCeiling: number;
  onMaxPriceChange: (value: number) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  /** e.g. { Color: ["Black", "White"] } — variant group names to their available option labels. */
  variantOptions: Record<string, string[]>;
  selectedVariantFilters: Record<string, string>;
  onVariantFilterChange: (group: string, value: string) => void;
}

export default function ProductFilters({
  search,
  onSearchChange,
  categories,
  selectedCategory,
  onCategoryChange,
  subCategories,
  selectedSubCategory,
  onSubCategoryChange,
  brands,
  selectedBrand,
  onBrandChange,
  minRating,
  onMinRatingChange,
  availability,
  onAvailabilityChange,
  maxPrice,
  priceCeiling,
  onMaxPriceChange,
  sortBy,
  onSortChange,
  variantOptions,
  selectedVariantFilters,
  onVariantFilterChange,
}: ProductFiltersProps) {
  return (
    <div className="relative z-30 w-full bg-white/80 backdrop-blur-xl rounded-[2rem] p-4 md:p-6 shadow-sm flex flex-col gap-5 mb-10">
      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <label className="relative flex-1 max-w-md">
          <span className="sr-only">Search products</span>
          <Search
            size={18}
            strokeWidth={1.75}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-gray-50 border border-gray-100 rounded-full pl-11 pr-4 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30"
          />
        </label>

        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span className="whitespace-nowrap font-medium">Sort by</span>
          <Dropdown
            label="Sort by"
            value={sortBy}
            onChange={(value) => onSortChange(value as SortOption)}
            options={Object.entries(SORT_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {(["All", ...categories] as const).map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              aria-pressed={selectedCategory === category}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category ? "bg-[#1b5cb8] text-white" : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-3 text-sm text-gray-600 min-w-[220px]">
          <span className="whitespace-nowrap font-medium">Up to {formatPrice(maxPrice)}</span>
          <input
            type="range"
            min={0}
            max={priceCeiling}
            step={10}
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(Number(e.target.value))}
            className="flex-1 accent-[#3b82f6]"
            aria-label="Maximum price"
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-3 items-center pt-1 border-t border-gray-100/80">
        {subCategories.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium whitespace-nowrap">Sub-category</span>
            <Dropdown
              label="Sub-category"
              value={selectedSubCategory}
              onChange={onSubCategoryChange}
              options={[{ value: "All", label: "All" }, ...subCategories.map((s) => ({ value: s, label: s }))]}
            />
          </div>
        )}

        {brands.length > 1 && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium whitespace-nowrap">Brand</span>
            <Dropdown
              label="Brand"
              value={selectedBrand}
              onChange={onBrandChange}
              options={[{ value: "All", label: "All" }, ...brands.map((b) => ({ value: b, label: b }))]}
            />
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-medium whitespace-nowrap">Rating</span>
          <Dropdown
            label="Rating"
            value={String(minRating)}
            onChange={(value) => onMinRatingChange(Number(value))}
            options={[
              { value: "0", label: "Any" },
              { value: "4", label: "4★ & up" },
              { value: "3", label: "3★ & up" },
              { value: "2", label: "2★ & up" },
            ]}
          />
        </div>

        {Object.entries(variantOptions).map(([group, values]) => (
          <div key={group} className="flex items-center gap-2 text-sm text-gray-600">
            <span className="font-medium whitespace-nowrap">{group}</span>
            <Dropdown
              label={group}
              value={selectedVariantFilters[group] ?? "All"}
              onChange={(value) => onVariantFilterChange(group, value)}
              options={[{ value: "All", label: "All" }, ...values.map((v) => ({ value: v, label: v }))]}
            />
          </div>
        ))}

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-medium whitespace-nowrap">Availability</span>
          <Dropdown
            label="Availability"
            value={availability}
            onChange={(value) => onAvailabilityChange(value as AvailabilityFilter)}
            options={Object.entries(AVAILABILITY_LABELS).map(([value, label]) => ({ value, label }))}
          />
        </div>
      </div>
    </div>
  );
}
