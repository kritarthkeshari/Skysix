import { apiFetch } from "@/lib/api/client";

export interface DeliveryZone {
  pinPrefix: string;
  label: string;
  estimatedDays: number;
}

export interface StoreSettings {
  shippingFee: number;
  freeShippingThreshold: number;
  defaultDeliveryEstimate: string;
  taxRatePercent: number;
  deliveryZones: DeliveryZone[];
}

export const DEFAULT_SETTINGS: StoreSettings = {
  shippingFee: 99,
  freeShippingThreshold: 1500,
  defaultDeliveryEstimate: "3-5 business days",
  taxRatePercent: 0,
  deliveryZones: [],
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
