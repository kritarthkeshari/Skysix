import { apiFetch } from "@/lib/api/client";

export interface DeliveryZone {
  pinPrefix: string;
  label: string;
  estimatedDays: number;
}

export interface FooterLink {
  label: string;
  url: string;
}

export interface SocialLinks {
  youtube: string;
  instagram: string;
  facebook: string;
  linkedin: string;
}

export interface StoreSettings {
  shippingFee: number;
  freeShippingThreshold: number;
  defaultDeliveryEstimate: string;
  taxRatePercent: number;
  deliveryZones: DeliveryZone[];
  logoUrl: string;
  contactAddress: string;
  contactHours: string;
  contactEmail: string;
  copyrightText: string;
  socialLinks: SocialLinks;
  footerLinks: FooterLink[];
  policyLinks: FooterLink[];
}

export const DEFAULT_SETTINGS: StoreSettings = {
  shippingFee: 99,
  freeShippingThreshold: 1500,
  defaultDeliveryEstimate: "3-5 business days",
  taxRatePercent: 0,
  deliveryZones: [],
  logoUrl: "",
  contactAddress: "Remote-first team,\nWorldwide shipping,\nSupport in English",
  contactHours: "Working hours: Mon–Fri, 9am–6pm EST",
  contactEmail: "support@skyxis.com",
  copyrightText: "Copyright © 2026, Skyxis Labs. All Rights Reserved.",
  socialLinks: { youtube: "", instagram: "", facebook: "", linkedin: "" },
  footerLinks: [
    { label: "Home", url: "/" },
    { label: "Products", url: "/products" },
    { label: "About Us", url: "/about" },
    { label: "Contact Us", url: "/support" },
    { label: "Support", url: "/support" },
    { label: "Blogs", url: "/blog" },
  ],
  policyLinks: [
    { label: "Shipping", url: "/policies/shipping" },
    { label: "Return", url: "/policies/return" },
    { label: "Privacy Policy", url: "/policies/privacy-policy" },
    { label: "Terms & Conditions", url: "/policies/terms-conditions" },
    { label: "Battery Replacement", url: "/policies/battery-replacement" },
    { label: "Warranty Information", url: "/policies/warranty-information" },
  ],
};

export async function getStoreSettings(): Promise<StoreSettings> {
  return apiFetch<StoreSettings>("/api/settings");
}

export async function updateStoreSettings(input: Partial<StoreSettings>): Promise<void> {
  await apiFetch("/api/settings", { method: "PUT", body: JSON.stringify(input) });
}

/** Longest-prefix match against configured zones; falls back to the store default estimate. */
export function estimateDeliveryForPin(pinCode: string, settings: StoreSettings): string {
  const matches = settings.deliveryZones
    .filter((z) => pinCode.startsWith(z.pinPrefix))
    .sort((a, b) => b.pinPrefix.length - a.pinPrefix.length);
  if (matches[0])
    return `${matches[0].label} — est. ${matches[0].estimatedDays} day${matches[0].estimatedDays === 1 ? "" : "s"}`;
  return settings.defaultDeliveryEstimate;
}
