/**
 * Source catalogue used by `npm run seed` to populate MongoDB. This is the same
 * data that used to live hardcoded in lib/products.ts before the backend existed —
 * kept here as the one-time seed input, not read by the running app.
 */
export const SEED_PRODUCTS = [
  {
    slug: "skyxis-pulse",
    sku: "SKX-PULSE-001",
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
    images: [
      { color: "bg-[#d5e2f2]", alt: "Skyxis Pulse headphones, front view", src: "/assets/skyxis-pulse-1.jpg" },
      {
        color: "bg-[#3a3632]",
        alt: "Skyxis Pulse headphones, black/orange colorway",
        src: "/assets/skyxis-pulse-2.jpg",
      },
      { color: "bg-[#c3d6ee]", alt: "Skyxis Pulse headphones, top-down view", src: "/assets/skyxis-pulse-3.jpg" },
      { color: "bg-[#e2d5c4]", alt: "Skyxis Pulse headphones, multiple angles", src: "/assets/skyxis-pulse-4.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Midnight Black", value: "midnight-black", image: "/assets/skyxis-pulse-2.jpg" },
          { label: "Cloud White", value: "cloud-white", image: "/assets/skyxis-pulse-1.jpg" },
          { label: "Ocean Blue", value: "ocean-blue", priceDelta: 10, image: "/assets/skyxis-pulse-3.jpg" },
        ],
      },
    ],
    specs: [
      { label: "Dimensions", value: "20.5 x 18.5 x 8.0 cm" },
      { label: "Manufacturer", value: "Skyxis" },
      { label: "Main Unit Weight", value: "320 g" },
      { label: "Country of Origin", value: "USA" },
      { label: "Battery Life", value: "120 Hours Playtime" },
      { label: "Bluetooth", value: "Version 5.3, LDAC Codec" },
      { label: "Noise Cancellation", value: "Adaptive ANC (50k/sec), up to 45dB" },
      { label: "Audio", value: "Hi-Res Audio, Spatial Audio" },
      { label: "Drivers", value: "40mm + 12mm Dual Drivers" },
      { label: "Fast Charging", value: "InstaCharge — 10 min = 15 hrs" },
    ],
    modelPath: "/headphone.glb",
    deliveryEstimate: "3-5 business days",
    warranty: "2-Year Manufacturer Warranty",
    warrantyMonths: 24,
  },
  {
    slug: "skyxis-pulse-mini",
    sku: "SKX-PULSE-002",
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
    images: [
      {
        color: "bg-[#dfe9f7]",
        alt: "Skyxis Pulse Mini headphones, front view",
        src: "/assets/skyxis-pulse-mini-1.jpg",
      },
      {
        color: "bg-[#2b2b2b]",
        alt: "Skyxis Pulse Mini headphones, purple colorway",
        src: "/assets/skyxis-pulse-mini-2.jpg",
      },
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
    warranty: "2-Year Manufacturer Warranty",
    warrantyMonths: 24,
  },
  {
    slug: "skyxis-buds",
    sku: "SKX-BUDS-001",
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
    images: [
      { color: "bg-[#f0ece1]", alt: "Skyxis Buds earbuds and case", src: "/assets/skyxis-buds-1.jpg" },
      { color: "bg-[#e5dfd0]", alt: "Skyxis Buds earbuds, side angle", src: "/assets/skyxis-buds-pro-1.jpg" },
      { color: "bg-[#dcd4c2]", alt: "Skyxis Buds earbuds, case open", src: "/assets/skyxis-buds-pro-2.jpg" },
      { color: "bg-[#d3c9b3]", alt: "Skyxis Buds earbuds, in-ear fit", src: "/assets/skyxis-buds-pro-3.jpg" },
      { color: "bg-[#c9bda3]", alt: "Skyxis Buds earbuds, top-down view", src: "/assets/skyxis-buds-1.jpg" },
    ],
    variants: [
      {
        name: "Color",
        options: [
          { label: "Midnight Black", value: "midnight-black", image: "/assets/skyxis-buds-pro-1.jpg" },
          { label: "Cloud White", value: "cloud-white", image: "/assets/skyxis-buds-1.jpg" },
          { label: "Ocean Blue", value: "ocean-blue", priceDelta: 10, image: "/assets/skyxis-buds-pro-2.jpg" },
          { label: "Coral Red", value: "coral-red", priceDelta: 10, image: "/assets/skyxis-buds-pro-3.jpg" },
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
    highlightImages: [
      "/assets/image/image.png",
      "/assets/image/image%20copy.png",
      "/assets/image/image%20copy%202.png",
      "/assets/image/image%20copy%203.png",
    ],
    modelPath: "/base.glb",
    deliveryEstimate: "2-4 business days",
    warranty: "1-Year Manufacturer Warranty",
    warrantyMonths: 12,
  },
  {
    slug: "skyxis-buds-pro",
    sku: "SKX-BUDS-002",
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
    images: [
      {
        color: "bg-[#e8ddf5]",
        alt: "Skyxis Buds Pro earbuds, ear-hook design, case open",
        src: "/assets/skyxis-buds-pro-1.jpg",
      },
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
    warranty: "1-Year Manufacturer Warranty",
    warrantyMonths: 12,
  },
  {
    slug: "skyxis-buds-air",
    sku: "SKX-BUDS-003",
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
    warranty: "1-Year Manufacturer Warranty",
    warrantyMonths: 12,
  },
  {
    slug: "skyxis-power",
    sku: "SKX-ACC-001",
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
    warranty: "2-Year Manufacturer Warranty",
    warrantyMonths: 24,
  },
  {
    slug: "skyxis-carry-case",
    sku: "SKX-ACC-002",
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
    warranty: "2-Year Manufacturer Warranty",
    warrantyMonths: 24,
  },
  {
    slug: "skyxis-cable-kit",
    sku: "SKX-ACC-003",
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
    images: [{ color: "bg-[#f5e9d7]", alt: "Skyxis braided USB-C cable kit", src: "/assets/skyxis-buds-pro-2.jpg" }],
    variants: [],
    specs: [
      { label: "Lengths", value: "0.3m, 1m, 2m" },
      { label: "Charging", value: "Up to 60W passthrough" },
      { label: "Manufacturer", value: "Skyxis" },
    ],
    deliveryEstimate: "3-5 business days",
    warranty: "2-Year Manufacturer Warranty",
    warrantyMonths: 24,
  },
];

export const SEED_CATEGORIES = [
  { name: "Headphones", slug: "headphones", image: "/assets/skyxis-pulse-1.jpg" },
  { name: "Earbuds", slug: "earbuds", image: "/assets/skyxis-buds-1.jpg" },
  { name: "Accessories", slug: "accessories", image: "/assets/skyxis-pulse-mini-2.jpg" },
];

/** CMS page content is HTML — wraps blank-line-separated plain text in <p> tags for seeding. */
function toHtmlParagraphs(text: string): string {
  return text
    .split("\n\n")
    .map((p) => `<p>${p}</p>`)
    .join("");
}

export const SEED_PAGES = [
  {
    slug: "about",
    title: "Designing the sound of silence.",
    content: toHtmlParagraphs(
      "Founded in 2026, Skyxis emerged from a simple realization: the world is too loud, and the technology designed to quiet it was too complex. We set out to build audio tools that feel invisible."
    ),
  },
  {
    slug: "shipping",
    title: "Shipping Policy",
    content: toHtmlParagraphs(
      "Headphones and earbuds ship within 1 business day and arrive in 2-5 business days depending on your location.\n\nOrders over the free-delivery threshold (set in Admin > Shipping & Tax) qualify for free standard delivery, applied automatically at checkout. Orders under that threshold ship for the configured flat rate.\n\nYou'll receive a shipping confirmation by email once your order leaves our warehouse, and can look up its status any time from the Support page using your order ID."
    ),
  },
  {
    slug: "return",
    title: "Return Policy",
    content: toHtmlParagraphs(
      "Every order includes 30 days from delivery to return or exchange, no questions asked.\n\nItems must be in original condition with all original packaging and accessories. Once we receive your return, refunds are issued to your original payment method within 5-7 business days.\n\nTo start a return, contact our support team with your order ID and we'll send you a prepaid shipping label."
    ),
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    content: toHtmlParagraphs(
      "We collect only what's needed to process your order: contact details, shipping address, and order history. We never sell your data to third parties.\n\nPayment details are handled by our payment processor and are never stored on Skyxis servers.\n\nYou can request a copy of your data, or ask us to delete it, at any time by contacting support@skyxis.com."
    ),
  },
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    content: toHtmlParagraphs(
      "By placing an order with Skyxis, you agree to these terms. Product prices, availability, and promotions are subject to change without notice.\n\nAll orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order for reasons including suspected fraud or product unavailability.\n\nUse of this website is also governed by our Privacy Policy and Return Policy, both linked from the footer."
    ),
  },
  {
    slug: "battery-replacement",
    title: "Battery Replacement",
    content: toHtmlParagraphs(
      "Skyxis headphones and earbuds are covered for battery replacement if capacity drops below 80% within the first year of ownership.\n\nAfter the first year, out-of-warranty battery replacement is available for a flat service fee, which varies by product line.\n\nContact support with your order ID and a description of your battery's current runtime to start a service request."
    ),
  },
  {
    slug: "warranty-information",
    title: "Warranty Information",
    content: toHtmlParagraphs(
      "All Skyxis products carry a 2-year limited warranty covering manufacturing defects in materials and workmanship under normal use.\n\nThe warranty does not cover damage from drops, water beyond the stated IP rating, or unauthorized repairs.\n\nTo file a warranty claim, contact support with your order ID, a description of the issue, and photos if applicable."
    ),
  },
];

export const SEED_FAQS = [
  {
    question: "Pairing Instructions",
    answer:
      "Hold the power button for 3 seconds until the LED pulses blue, then select your Skyxis device from your phone or laptop's Bluetooth menu. Once paired, it reconnects automatically.",
    order: 1,
  },
  {
    question: "Return Policy",
    answer:
      "Every order includes 30 days to return or exchange, no questions asked. Items must be in original condition with packaging. Refunds are issued to your original payment method.",
    order: 2,
  },
  {
    question: "Warranty Info",
    answer:
      "All Skyxis products carry a 2-year limited warranty covering manufacturing defects. Battery capacity is also covered if it drops below 80% within the first year.",
    order: 3,
  },
  {
    question: "Shipping Times",
    answer:
      "Headphones and earbuds ship in 2-5 business days depending on your location. Free delivery is shown automatically at checkout once your order crosses the configured threshold.",
    order: 4,
  },
];
