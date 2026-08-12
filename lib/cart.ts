import { CartItem } from "@/types/cart";

/** Fallback values used before store settings load from the server (see lib/api/settings.ts). */
export const FREE_DELIVERY_THRESHOLD = 1500;
export const STANDARD_DELIVERY_FEE = 99;

export function cartItemKey(productId: string, selectedVariants: Record<string, string>): string {
  const variantKey = Object.entries(selectedVariants)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join("|");
  return `${productId}::${variantKey}`;
}

export function getItemSubtotal(item: CartItem): number {
  return item.price * item.quantity;
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + getItemSubtotal(item), 0);
}

export function getDeliveryFee(
  subtotal: number,
  shippingFee = STANDARD_DELIVERY_FEE,
  freeShippingThreshold = FREE_DELIVERY_THRESHOLD
): number {
  if (subtotal === 0 || subtotal >= freeShippingThreshold) return 0;
  return shippingFee;
}

export interface CartTotals {
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  tax: number;
  total: number;
}

export interface CartTotalsConfig {
  shippingFee: number;
  freeShippingThreshold: number;
  taxRatePercent: number;
}

const DEFAULT_TOTALS_CONFIG: CartTotalsConfig = {
  shippingFee: STANDARD_DELIVERY_FEE,
  freeShippingThreshold: FREE_DELIVERY_THRESHOLD,
  taxRatePercent: 0,
};

/**
 * discountAmount comes from the server (/api/coupons/apply) — never trust a client-computed
 * discount. shippingFee/freeShippingThreshold/taxRatePercent come from /api/settings; this is a
 * client-side preview only — the order total placed is always recomputed server-side too.
 */
export function getCartTotals(
  items: CartItem[],
  discountAmount = 0,
  config: CartTotalsConfig = DEFAULT_TOTALS_CONFIG
): CartTotals {
  const subtotal = getCartSubtotal(items);
  const cappedDiscount = Math.min(discountAmount, subtotal);
  const deliveryFee = getDeliveryFee(subtotal - cappedDiscount, config.shippingFee, config.freeShippingThreshold);
  const tax = Math.round(((subtotal - cappedDiscount) * config.taxRatePercent) / 100);
  const total = subtotal - cappedDiscount + deliveryFee + tax;
  return { subtotal, discountAmount: cappedDiscount, deliveryFee, tax, total };
}
