import { Product, ProductCategory } from "@/types/product";

/**
 * Temporary product catalogue. No product/e-commerce backend exists yet, so this
 * file stands in for one. Shape mirrors what a future API response should look
 * like (id/slug/price/stock/variants/specs) so swapping in a real data source
 * later only means replacing the functions below, not touching call sites.
 */
const PRODUCTS: Product[] = [
  {
    id: "skyxis-pulse",
    slug: "skyxis-pulse",
    name: "Skyxis Pulse",
    shortDescription: "Premium wireless headphones with industry-leading adaptive ANC.",
    description:
      "Skyxis Pulse pairs studio-grade drivers with Adaptive ANC that reads your environment 50,000 times per second, cancelling exactly what you need it to — nothing less, nothing more. Dual Bluetooth 5.3 connections mean you never re-pair between your phone and laptop again.",
    price: 299,
    originalPrice: 349,
    category: "Headphones",
    stock: 24,
    badge: "Bestseller",
    rating: 4.8,
    reviewCount: 312,
    popularity: 98,
    createdAt: "2026-05-02",
    images: [
      { color: "bg-[#d5e2f2]", alt: "Skyxis Pulse headphones, front view", src: "/assets/skyxis-pulse-1.jpg" },
      { color: "bg-[#3a3632]", alt: "Skyxis Pulse headphones, black/orange colorway", src: "/assets/skyxis-pulse-2.jpg" },
      { color: "bg-[#c3d6ee]", alt: "Skyxis Pulse headphones, top-down view", src: "/assets/skyxis-pulse-3.jpg" },
      { color: "bg-[#e2d5c4]", alt: "Skyxis Pulse headphones, multiple angles", src: "/assets/skyxis-pulse-4.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Midnight Black", value: "midnight-black" },
          { label: "Cloud White", value: "cloud-white" },
          { label: "Ocean Blue", value: "ocean-blue", priceDelta: 10 },
        ],
      },
    ],
    specs: [
      { label: "Dimensions", value: "20.5 x 18.5 x 8.0 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "320 g" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 40 Hours" },
      { label: "Bluetooth", value: "Version 5.3" },
      { label: "Noise Cancellation", value: "Adaptive ANC (50k/sec)" },
    ],
    modelPath: "/headphone.glb",
    deliveryEstimate: "3-5 business days",
  },
  {
    id: "skyxis-pulse-mini",
    slug: "skyxis-pulse-mini",
    name: "Skyxis Pulse Mini",
    shortDescription: "A lighter, on-ear take on Pulse for all-day carry.",
    description:
      "Pulse Mini keeps the Adaptive ANC engine and dual-device pairing of the original in a foldable on-ear shell that's 30% lighter — built for commutes, calls, and everything between.",
    price: 249,
    category: "Headphones",
    stock: 15,
    badge: "New",
    rating: 4.6,
    reviewCount: 48,
    popularity: 72,
    createdAt: "2026-07-18",
    images: [
      { color: "bg-[#dfe9f7]", alt: "Skyxis Pulse Mini headphones, front view", src: "/assets/skyxis-pulse-mini-1.jpg" },
      { color: "bg-[#2b2b2b]", alt: "Skyxis Pulse Mini headphones, purple colorway", src: "/assets/skyxis-pulse-mini-2.jpg" },
      { color: "bg-[#f0eadd]", alt: "Skyxis Pulse Mini headphones, folded", src: "/assets/skyxis-pulse-mini-3.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Graphite", value: "graphite" },
          { label: "Sand", value: "sand" },
        ],
      },
    ],
    specs: [
      { label: "Dimensions", value: "17.0 x 15.5 x 6.5 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "210 g" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 32 Hours" },
      { label: "Bluetooth", value: "Version 5.3" },
      { label: "Noise Cancellation", value: "Adaptive ANC (30k/sec)" },
    ],
    deliveryEstimate: "3-5 business days",
  },
  {
    id: "skyxis-buds",
    slug: "skyxis-buds",
    name: "Skyxis Buds",
    shortDescription: "True wireless earbuds offering pristine sound and all-day comfort.",
    description:
      "Skyxis Buds fit disappear-in-your-ear small while packing dual drivers and Adaptive ANC. 8 hours per charge, 30 with the case, and IPX4 splash resistance for runs in the rain.",
    price: 149,
    originalPrice: 179,
    category: "Earbuds",
    stock: 40,
    badge: "Bestseller",
    rating: 4.7,
    reviewCount: 501,
    popularity: 95,
    createdAt: "2026-03-10",
    images: [
      { color: "bg-[#f0ece1]", alt: "Skyxis Buds earbuds and case", src: "/assets/skyxis-buds-1.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Midnight Black", value: "midnight-black" },
          { label: "Cloud White", value: "cloud-white" },
        ],
      },
    ],
    specs: [
      { label: "Dimensions", value: "2.5 x 2.0 x 1.8 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "5.4 g (per bud)" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 8 Hours (30h with case)" },
      { label: "Bluetooth", value: "Version 5.3" },
      { label: "Water Resistance", value: "IPX4" },
    ],
    modelPath: "/base.glb",
    deliveryEstimate: "2-4 business days",
  },
  {
    id: "skyxis-buds-pro",
    slug: "skyxis-buds-pro",
    name: "Skyxis Buds Pro",
    shortDescription: "Our most advanced earbuds, with spatial audio and head tracking.",
    description:
      "Buds Pro adds dynamic head-tracked spatial audio and a stronger ANC stage on top of everything Buds already does well — for listeners who want the flagship experience in a true-wireless form factor.",
    price: 199,
    category: "Earbuds",
    stock: 8,
    badge: "Limited Edition",
    rating: 4.9,
    reviewCount: 76,
    popularity: 84,
    createdAt: "2026-06-20",
    images: [
      { color: "bg-[#e8ddf5]", alt: "Skyxis Buds Pro earbuds, ear-hook design, case open", src: "/assets/skyxis-buds-pro-1.jpg" },
      { color: "bg-[#d9c9ee]", alt: "Skyxis Buds Pro case, closed", src: "/assets/skyxis-buds-pro-2.jpg" },
      { color: "bg-[#efe6d8]", alt: "Skyxis Buds Pro earbud detail", src: "/assets/skyxis-buds-pro-3.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Deep Violet", value: "deep-violet" },
          { label: "Midnight Black", value: "midnight-black" },
        ],
      },
    ],
    specs: [
      { label: "Dimensions", value: "2.6 x 2.1 x 1.9 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "5.8 g (per bud)" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 7 Hours (26h with case)" },
      { label: "Bluetooth", value: "Version 5.3" },
      { label: "Water Resistance", value: "IPX5" },
      { label: "Spatial Audio", value: "Dynamic head tracking" },
    ],
    deliveryEstimate: "2-4 business days",
  },
  {
    id: "skyxis-buds-air",
    slug: "skyxis-buds-air",
    name: "Skyxis Buds Air",
    shortDescription: "Featherweight earbuds for everyday listening, at an everyday price.",
    description:
      "Buds Air strips the case down and the price with it, without giving up the clean Skyxis tuning. A great first pair, or a spare for the gym bag.",
    price: 99,
    category: "Earbuds",
    stock: 60,
    badge: "New",
    rating: 4.4,
    reviewCount: 22,
    popularity: 55,
    createdAt: "2026-07-30",
    images: [
      { color: "bg-[#dff0e6]", alt: "Skyxis Buds Air earbuds and case", src: "/assets/skyxis-buds-pro-3.jpg" },
      { color: "bg-[#cbe6d6]", alt: "Skyxis Buds Air earbuds, in case", src: "/assets/skyxis-buds-1.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Cloud White", value: "cloud-white" },
          { label: "Sky Blue", value: "sky-blue" },
        ],
      },
    ],
    specs: [
      { label: "Dimensions", value: "2.3 x 1.9 x 1.7 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "4.6 g (per bud)" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "Up to 6 Hours (20h with case)" },
      { label: "Bluetooth", value: "Version 5.2" },
      { label: "Water Resistance", value: "IPX4" },
    ],
    deliveryEstimate: "2-4 business days",
  },
  {
    id: "skyxis-power",
    slug: "skyxis-power",
    name: "Skyxis Power 70W",
    shortDescription: "Ultra-fast GaN charger to keep all your devices powered.",
    description:
      "A compact 70W GaN charger with three ports, smart load-balancing, and enough headroom to fast-charge a laptop and two audio devices at once.",
    price: 49,
    category: "Accessories",
    stock: 120,
    rating: 4.5,
    reviewCount: 140,
    popularity: 61,
    createdAt: "2026-04-14",
    images: [
      { color: "bg-[#e2d5c4]", alt: "Skyxis Power 70W GaN charger", src: "/assets/skyxis-pulse-mini-2.jpg" },
      { color: "bg-[#d6c7b3]", alt: "Skyxis Power 70W charger, ports view", src: "/assets/skyxis-pulse-2.jpg" },
    ],
    variants: [
      {
        name: "Plug",
        options: [
          { label: "US", value: "us" },
          { label: "UK", value: "uk" },
          { label: "EU", value: "eu" },
        ],
      },
    ],
    specs: [
      { label: "Output", value: "70W max (GaN)" },
      { label: "Ports", value: "2x USB-C, 1x USB-A" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Weight", value: "128 g" },
      { label: "Country of Origin", value: "USA" },
    ],
    deliveryEstimate: "3-5 business days",
  },
  {
    id: "skyxis-carry-case",
    slug: "skyxis-carry-case",
    name: "Skyxis Carry Case",
    shortDescription: "Molded protective case for Pulse and Pulse Mini.",
    description:
      "A hard-shell EVA case shaped to Pulse and Pulse Mini, with a mesh pocket for cables and a carabiner loop for your bag.",
    price: 29,
    category: "Accessories",
    stock: 75,
    rating: 4.3,
    reviewCount: 63,
    popularity: 40,
    createdAt: "2026-05-28",
    images: [{ color: "bg-[#ece6f5]", alt: "Skyxis molded carry case", src: "/assets/skyxis-pulse-mini-3.jpg" }],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Black", value: "black" },
          { label: "Navy", value: "navy" },
        ],
      },
    ],
    specs: [
      { label: "Material", value: "Molded EVA shell" },
      { label: "Fits", value: "Pulse, Pulse Mini" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Weight", value: "95 g" },
    ],
    deliveryEstimate: "3-5 business days",
  },
  {
    id: "skyxis-cable-kit",
    slug: "skyxis-cable-kit",
    name: "Skyxis Cable Kit",
    shortDescription: "Braided USB-C cables in three lengths, for desk and travel.",
    description:
      "Three braided USB-C to USB-C cables — 0.3m, 1m, and 2m — rated for 60W passthrough charging, so one kit covers your desk, your bag, and your bedside.",
    price: 19,
    category: "Accessories",
    stock: 200,
    badge: "New",
    rating: 4.2,
    reviewCount: 19,
    popularity: 33,
    createdAt: "2026-07-05",
    images: [{ color: "bg-[#f5e9d7]", alt: "Skyxis braided USB-C cable kit", src: "/assets/skyxis-buds-pro-2.jpg" }],
    variants: [],
    specs: [
      { label: "Lengths", value: "0.3m, 1m, 2m" },
      { label: "Charging", value: "Up to 60W passthrough" },
      { label: "Manufacturer", value: "Skyxis" },
    ],
    deliveryEstimate: "3-5 business days",
  },
];

export function getAllProducts(): Product[] {
  return PRODUCTS;
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getCategories(): ProductCategory[] {
  return Array.from(new Set(PRODUCTS.map((p) => p.category)));
}

export function getFeaturedProducts(limit = 3): Product[] {
  return [...PRODUCTS].sort((a, b) => b.popularity - a.popularity).slice(0, limit);
}

export function getNewArrivals(limit = 4): Product[] {
  return [...PRODUCTS]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);
}

export function getBestSellers(limit = 4): Product[] {
  return [...PRODUCTS].filter((p) => p.badge === "Bestseller" || p.popularity >= 80).sort((a, b) => b.popularity - a.popularity).slice(0, limit);
}

export function getEffectivePrice(product: Product, selectedValues: Record<string, string>): number {
  const delta = product.variants.reduce((sum, group) => {
    const chosen = group.options.find((o) => o.value === selectedValues[group.name]);
    return sum + (chosen?.priceDelta ?? 0);
  }, 0);
  return product.price + delta;
}

export function resolveVariantLabels(
  product: Product,
  selectedValues: Record<string, string>
): Record<string, string> {
  const labels: Record<string, string> = {};
  for (const group of product.variants) {
    const option = group.options.find((o) => o.value === selectedValues[group.name]);
    if (option) labels[group.name] = option.label;
  }
  return labels;
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, limit);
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
