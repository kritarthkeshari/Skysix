import type { SettingsDoc } from "@/lib/server/models/Settings";

/**
 * Best-guess delivery window in days for a destination PIN: the matching delivery zone's
 * `estimatedDays` (longest prefix wins, same rule as the serviceability check), else a number
 * parsed from the store's default estimate string (e.g. "3-5 business days" → 5), else 7.
 */
export function estimateDeliveryDays(settings: SettingsDoc, pinCode: string): number {
  const zone = settings.deliveryZones
    .filter((z) => pinCode.startsWith(z.pinPrefix))
    .sort((a, b) => b.pinPrefix.length - a.pinPrefix.length)[0];
  if (zone?.estimatedDays) return zone.estimatedDays;

  const nums = (settings.defaultDeliveryEstimate ?? "").match(/\d+/g);
  if (nums?.length) return Math.max(...nums.map(Number));
  return 7;
}

/** The estimated delivery date for an order placed `from` (default now) shipping to `pinCode`. */
export function estimateDeliveryDate(settings: SettingsDoc, pinCode: string, from: Date = new Date()): Date {
  const date = new Date(from);
  date.setDate(date.getDate() + estimateDeliveryDays(settings, pinCode));
  return date;
}
