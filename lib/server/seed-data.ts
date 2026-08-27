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
      { label: "Battery Life", value: "120 Hours Playtime" },
      { label: "Bluetooth", value: "Version 5.3, LDAC Codec" },
      { label: "Noise Cancellation", value: "Adaptive ANC (50k/sec), up to 45dB" },
      { label: "Audio", value: "Hi-Res Audio, Spatial Audio" },
      { label: "Drivers", value: "40mm + 12mm Dual Drivers" },
      { label: "Fast Charging", value: "InstaCharge — 10 min = 15 hrs" },
    ],
    highlights: [
      {
        title: "Adaptive ANC, 50,000×/sec",
        description: "Cancels exactly what you need it to, up to 45dB.",
        media: "/assets/skyxis-pulse-2.jpg",
        mediaType: "image",
      },
      {
        title: "120 hours on a charge",
        description: "InstaCharge: 10 minutes = 15 hours of playback.",
        media: "/assets/skyxis-pulse-3.jpg",
        mediaType: "image",
      },
      {
        title: "Dual Bluetooth 5.3",
        description: "Stay paired to your phone and laptop at once.",
        media: "/assets/skyxis-pulse-4.jpg",
        mediaType: "image",
      },
      {
        title: "Hi-Res + Spatial Audio",
        description: "Studio-grade drivers tuned for detail.",
        media: "/assets/skyxis-pulse-1.jpg",
        mediaType: "image",
      },
      {
        title: "40mm + 12mm dual drivers",
        description: "Deeper bass, cleaner highs.",
        media: "/assets/skyxis-buds-pro-1.jpg",
        mediaType: "image",
      },
      {
        title: "Foldable, travel-ready",
        description: "Folds flat into the included case.",
        media: "/assets/skyxis-pulse-mini-3.jpg",
        mediaType: "image",
      },
      {
        title: "Memory-foam ear cushions",
        description: "All-day comfort, even on long flights.",
        media: "/assets/skyxis-buds-pro-2.jpg",
        mediaType: "image",
      },
      {
        title: "LDAC codec support",
        description: "Hi-fi streaming quality over Bluetooth.",
        media: "/assets/skyxis-pulse-mini-1.jpg",
        mediaType: "image",
      },
    ],
    modelPath: "/headphone.glb",
    deliveryEstimate: "3-5 business days",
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
    highlights: [
      {
        title: "30% lighter, same ANC",
        description: "The Pulse engine, shrunk for all-day carry.",
        media: "/assets/skyxis-pulse-mini-1.jpg",
        mediaType: "image",
      },
      {
        title: "Folds flat, goes anywhere",
        description: "Drops straight into a bag pocket.",
        media: "/assets/skyxis-pulse-mini-3.jpg",
        mediaType: "image",
      },
      {
        title: "Up to 32 hours playback",
        description: "A full week of commutes on one charge.",
        media: "/assets/skyxis-pulse-mini-2.jpg",
        mediaType: "image",
      },
      {
        title: "Dual-device pairing",
        description: "Switch between phone and laptop instantly.",
        media: "/assets/skyxis-pulse-2.jpg",
        mediaType: "image",
      },
      {
        title: "On-ear comfort, all day",
        description: "Soft cushions built for long wear.",
        media: "/assets/skyxis-buds-pro-3.jpg",
        mediaType: "image",
      },
      {
        title: "Adaptive ANC, 30,000×/sec",
        description: "Quiets the world without the pressure feel.",
        media: "/assets/skyxis-pulse-3.jpg",
        mediaType: "image",
      },
    ],
    deliveryEstimate: "3-5 business days",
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
    images: [{ color: "bg-[#f0ece1]", alt: "Skyxis Buds earbuds and case", src: "/assets/skyxis-buds-1.jpg" }],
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
    highlights: [
      {
        title: "Disappear-in-your-ear comfort",
        description: "Small enough to forget you're wearing them.",
        media: "/assets/skyxis-buds-1.jpg",
        mediaType: "image",
      },
      {
        title: "30 hours, case included",
        description: "8 hours per charge, 30 with the case.",
        media: "/assets/skyxis-buds-pro-3.jpg",
        mediaType: "image",
      },
      {
        title: "IPX4 splash resistance",
        description: "Built for runs in the rain.",
        media: "/assets/skyxis-pulse-mini-2.jpg",
        mediaType: "image",
      },
      {
        title: "Dual drivers, clean tuning",
        description: "Pristine sound in a tiny shell.",
        media: "/assets/skyxis-buds-pro-1.jpg",
        mediaType: "image",
      },
      {
        title: "Adaptive ANC on the go",
        description: "Quiets traffic, keeps your music.",
        media: "/assets/skyxis-pulse-2.jpg",
        mediaType: "image",
      },
      {
        title: "Wireless charging case",
        description: "Drop it on any Qi pad to top up.",
        media: "/assets/skyxis-buds-pro-2.jpg",
        mediaType: "image",
      },
    ],
    modelPath: "/base.glb",
    deliveryEstimate: "2-4 business days",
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
    highlights: [
      {
        title: "Dynamic head-tracked spatial audio",
        description: "Sound stays locked in place as you turn.",
        media: "/assets/skyxis-buds-pro-1.jpg",
        mediaType: "image",
      },
      {
        title: "A stronger ANC stage",
        description: "Deeper cancellation, tuned for flights.",
        media: "/assets/skyxis-buds-pro-2.jpg",
        mediaType: "image",
      },
      {
        title: "26 hours with the case",
        description: "7 hours per charge, 26 total.",
        media: "/assets/skyxis-buds-pro-3.jpg",
        mediaType: "image",
      },
      {
        title: "IPX5 water resistance",
        description: "Sweat-proof for every workout.",
        media: "/assets/skyxis-buds-1.jpg",
        mediaType: "image",
      },
      {
        title: "Ear-hook stability",
        description: "Stays put through runs and reps.",
        media: "/assets/skyxis-pulse-mini-1.jpg",
        mediaType: "image",
      },
      {
        title: "Flagship tuning, true wireless",
        description: "The best of Skyxis, untethered.",
        media: "/assets/skyxis-pulse-1.jpg",
        mediaType: "image",
      },
    ],
    deliveryEstimate: "2-4 business days",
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
    highlights: [
      {
        title: "The clean Skyxis tuning",
        description: "Everyday price, no compromise on sound.",
        media: "/assets/skyxis-buds-pro-3.jpg",
        mediaType: "image",
      },
      {
        title: "Featherweight, all-day fit",
        description: "You'll forget they're in.",
        media: "/assets/skyxis-buds-1.jpg",
        mediaType: "image",
      },
      {
        title: "6 hrs, 20 with the case",
        description: "Enough for a full workday.",
        media: "/assets/skyxis-pulse-mini-2.jpg",
        mediaType: "image",
      },
      {
        title: "IPX4 splash resistant",
        description: "Sweat and light rain, no problem.",
        media: "/assets/skyxis-pulse-mini-3.jpg",
        mediaType: "image",
      },
      {
        title: "A great first pair",
        description: "Or a spare for the gym bag.",
        media: "/assets/skyxis-pulse-4.jpg",
        mediaType: "image",
      },
    ],
    deliveryEstimate: "2-4 business days",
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
    highlights: [
      {
        title: "70W across three ports",
        description: "Charge a laptop and two devices at once.",
        media: "/assets/skyxis-pulse-mini-2.jpg",
        mediaType: "image",
      },
      {
        title: "Smart load-balancing GaN",
        description: "Faster, cooler than silicon chargers.",
        media: "/assets/skyxis-pulse-2.jpg",
        mediaType: "image",
      },
      {
        title: "Pocket-sized, travel ready",
        description: "Barely bigger than the plug itself.",
        media: "/assets/skyxis-pulse-mini-1.jpg",
        mediaType: "image",
      },
      {
        title: "Overcharge protected",
        description: "Cool-running, safe on any device.",
        media: "/assets/skyxis-buds-1.jpg",
        mediaType: "image",
      },
      {
        title: "USB-C and USB-A ports",
        description: "One charger, every cable you own.",
        media: "/assets/skyxis-buds-pro-1.jpg",
        mediaType: "image",
      },
    ],
    deliveryEstimate: "3-5 business days",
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
    highlights: [
      {
        title: "Shaped to fit, not just any case",
        description: "Molded EVA shell fitted to Pulse and Pulse Mini.",
        media: "/assets/skyxis-pulse-mini-3.jpg",
        mediaType: "image",
      },
      {
        title: "Mesh pocket for cables",
        description: "Keep your charger and cable together.",
        media: "/assets/skyxis-buds-pro-2.jpg",
        mediaType: "image",
      },
      {
        title: "Carabiner loop",
        description: "Clip it straight onto your bag.",
        media: "/assets/skyxis-pulse-3.jpg",
        mediaType: "image",
      },
      {
        title: "Molded EVA shell",
        description: "Hard-shell protection against drops.",
        media: "/assets/skyxis-pulse-mini-1.jpg",
        mediaType: "image",
      },
      {
        title: "Fits Pulse and Pulse Mini",
        description: "One case, both headphones.",
        media: "/assets/skyxis-pulse-1.jpg",
        mediaType: "image",
      },
    ],
    deliveryEstimate: "3-5 business days",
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
    highlights: [
      {
        title: "One kit, every length",
        description: "0.3m, 1m, and 2m — desk, bag, bedside.",
        media: "/assets/skyxis-buds-pro-2.jpg",
        mediaType: "image",
      },
      {
        title: "60W passthrough charging",
        description: "Fast enough for a laptop.",
        media: "/assets/skyxis-pulse-2.jpg",
        mediaType: "image",
      },
      {
        title: "Braided, tangle-resistant",
        description: "Built to survive a bag full of gear.",
        media: "/assets/skyxis-pulse-mini-2.jpg",
        mediaType: "image",
      },
      {
        title: "Desk, bag, and bedside covered",
        description: "Three lengths, zero compromises.",
        media: "/assets/skyxis-buds-pro-3.jpg",
        mediaType: "image",
      },
      {
        title: "Built to outlast the cheap stuff",
        description: "Reinforced connectors, longer life.",
        media: "/assets/skyxis-buds-1.jpg",
        mediaType: "image",
      },
    ],
    deliveryEstimate: "3-5 business days",
  },
];

export const SEED_CATEGORIES = [
  { name: "Headphones", slug: "headphones", image: "/assets/skyxis-pulse-1.jpg" },
  { name: "Earbuds", slug: "earbuds", image: "/assets/skyxis-buds-1.jpg" },
  { name: "Accessories", slug: "accessories", image: "/assets/skyxis-pulse-mini-2.jpg" },
];

export const SEED_PAGES = [
  {
    slug: "about",
    title: "Designing the sound of silence.",
    content:
      "Founded in 2026, Skyxis emerged from a simple realization: the world is too loud, and the technology designed to quiet it was too complex. We set out to build audio tools that feel invisible.",
  },
  {
    slug: "shipping",
    title: "Shipping Policy",
    content:
      "Headphones and earbuds ship within 1 business day and arrive in 2-5 business days depending on your location.\n\nOrders over the free-delivery threshold (set in Admin > Shipping & Tax) qualify for free standard delivery, applied automatically at checkout. Orders under that threshold ship for the configured flat rate.\n\nYou'll receive a shipping confirmation by email once your order leaves our warehouse, and can look up its status any time from the Support page using your order ID.",
  },
  {
    slug: "return",
    title: "Return Policy",
    content:
      "Every order includes 30 days from delivery to return or exchange, no questions asked.\n\nItems must be in original condition with all original packaging and accessories. Once we receive your return, refunds are issued to your original payment method within 5-7 business days.\n\nTo start a return, contact our support team with your order ID and we'll send you a prepaid shipping label.",
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    content:
      "We collect only what's needed to process your order: contact details, shipping address, and order history. We never sell your data to third parties.\n\nPayment details are handled by our payment processor and are never stored on Skyxis servers.\n\nYou can request a copy of your data, or ask us to delete it, at any time by contacting support@skyxis.com.",
  },
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    content:
      "By placing an order with Skyxis, you agree to these terms. Product prices, availability, and promotions are subject to change without notice.\n\nAll orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order for reasons including suspected fraud or product unavailability.\n\nUse of this website is also governed by our Privacy Policy and Return Policy, both linked from the footer.",
  },
  {
    slug: "battery-replacement",
    title: "Battery Replacement",
    content:
      "Skyxis headphones and earbuds are covered for battery replacement if capacity drops below 80% within the first year of ownership.\n\nAfter the first year, out-of-warranty battery replacement is available for a flat service fee, which varies by product line.\n\nContact support with your order ID and a description of your battery's current runtime to start a service request.",
  },
  {
    slug: "warranty-information",
    title: "Warranty Information",
    content:
      "All Skyxis products carry a 2-year limited warranty covering manufacturing defects in materials and workmanship under normal use.\n\nThe warranty does not cover damage from drops, water beyond the stated IP rating, or unauthorized repairs.\n\nTo file a warranty claim, contact support with your order ID, a description of the issue, and photos if applicable.",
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
