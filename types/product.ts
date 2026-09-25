export type ProductCategory = "Headphones" | "Earbuds" | "Accessories";

export type ProductBadge = "New" | "Bestseller" | "Limited Edition";

export interface ProductVariantOption {
  label: string;
  value: string;
  /** extra price delta applied when this option is selected, in the store's base currency */
  priceDelta?: number;
  /** photo shown in the gallery when this option is selected, admin-uploaded */
  image?: string;
}

export interface ProductVariantGroup {
  name: string;
  options: ProductVariantOption[];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductImage {
  /** brand color block shown behind/in place of a real photo */
  color: string;
  alt: string;
  /** real product photo path under /public, when available */
  src?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  /** Per-product tax rate (%), overrides the store-wide rate when set above 0. */
  tax: number;
  category: ProductCategory;
  subCategory?: string;
  brand: string;
  stock: number;
  badge?: ProductBadge;
  rating: number;
  reviewCount: number;
  popularity: number;
  createdAt: string;
  images: ProductImage[];
  variants: ProductVariantGroup[];
  specs: ProductSpec[];
  /** banner images shown in the Quick Product Highlights section, admin-uploaded, any count */
  highlightImages?: string[];
  modelPath?: string;
  deliveryEstimate: string;
  /** admin-configurable warranty text, e.g. "1 Year Manufacturer Warranty" */
  warranty?: string;
  /** warranty coverage in months from delivery; 0/undefined = no warranty claims */
  warrantyMonths?: number;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
}
