import { Product } from "@/types/product";

/**
 * Pure, client-safe product helpers — no data access here. Catalogue data now
 * lives in MongoDB; server components read it via lib/server/products.ts and
 * client components fetch it via lib/api/products.ts.
 */

export function getEffectivePrice(product: Product, selectedValues: Record<string, string>): number {
  const delta = product.variants.reduce((sum, group) => {
    const chosen = group.options.find((o) => o.value === selectedValues[group.name]);
    return sum + (chosen?.priceDelta ?? 0);
  }, 0);
  return product.price + delta;
}

/** First selected variant option that has its own photo, or undefined if none do. */
export function resolveVariantImage(product: Product, selectedValues: Record<string, string>): string | undefined {
  for (const group of product.variants) {
    const option = group.options.find((o) => o.value === selectedValues[group.name]);
    if (option?.image) return option.image;
  }
  return undefined;
}

export function resolveVariantLabels(product: Product, selectedValues: Record<string, string>): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const group of product.variants) {
    const option = group.options.find((o) => o.value === selectedValues[group.name]);
    if (option) labels[group.name] = option.label;
  }
  return labels;
}

export const LOW_STOCK_THRESHOLD = 10;

export interface StockStatus {
  label: string;
  colorClass: string;
  inStock: boolean;
}

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return { label: "Out of Stock", colorClass: "text-red-500", inStock: false };
  if (stock <= LOW_STOCK_THRESHOLD) {
    return { label: `Only ${stock} left`, colorClass: "text-amber-500", inStock: true };
  }
  return { label: "In Stock", colorClass: "text-[#10b981]", inStock: true };
}
