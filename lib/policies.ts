export interface Policy {
  slug: string;
  title: string;
  content: string[];
}

const POLICIES: Policy[] = [
  {
    slug: "shipping",
    title: "Shipping Policy",
    content: [
      "Headphones and earbuds ship within 1 business day and arrive in 2-5 business days depending on your location.",
      "Orders over $150 qualify for free standard delivery, applied automatically at checkout. Orders under that threshold ship for a flat $9.99.",
      "You'll receive a shipping confirmation by email once your order leaves our warehouse, and can look up its status any time from the Support page using your order ID.",
    ],
  },
  {
    slug: "return",
    title: "Return Policy",
    content: [
      "Every order includes 30 days from delivery to return or exchange, no questions asked.",
      "Items must be in original condition with all original packaging and accessories. Once we receive your return, refunds are issued to your original payment method within 5-7 business days.",
      "To start a return, contact our support team with your order ID and we'll send you a prepaid shipping label.",
    ],
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    content: [
      "We collect only what's needed to process your order: contact details, shipping address, and order history. We never sell your data to third parties.",
      "Payment details are handled by our payment processor and are never stored on Skyxis servers.",
      "You can request a copy of your data, or ask us to delete it, at any time by contacting support@skyxis.com.",
    ],
  },
  {
    slug: "battery-replacement",
    title: "Battery Replacement",
    content: [
      "Skyxis headphones and earbuds are covered for battery replacement if capacity drops below 80% within the first year of ownership.",
      "After the first year, out-of-warranty battery replacement is available for a flat service fee, which varies by product line.",
      "Contact support with your order ID and a description of your battery's current runtime to start a service request.",
    ],
  },
  {
    slug: "warranty-information",
    title: "Warranty Information",
    content: [
      "All Skyxis products carry a 2-year limited warranty covering manufacturing defects in materials and workmanship under normal use.",
      "The warranty does not cover damage from drops, water beyond the stated IP rating, or unauthorized repairs.",
      "To file a warranty claim, contact support with your order ID, a description of the issue, and photos if applicable.",
    ],
  },
];

export function getAllPolicies(): Policy[] {
  return POLICIES;
}

export function getPolicyBySlug(slug: string): Policy | undefined {
  return POLICIES.find((p) => p.slug === slug);
}
