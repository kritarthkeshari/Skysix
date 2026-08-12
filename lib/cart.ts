import { CartItem } from "@/types/cart";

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

export function getDeliveryFee(subtotal: number): number {
  if (subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD) return 0;
  return STANDARD_DELIVERY_FEE;
}

export interface CartTotals {
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
}

/** discountAmount comes from the server (/api/coupons/apply) — never trust a client-computed discount. */
export function getCartTotals(items: CartItem[], discountAmount = 0): CartTotals {
  const subtotal = getCartSubtotal(items);
  const cappedDiscount = Math.min(discountAmount, subtotal);
  const deliveryFee = getDeliveryFee(subtotal - cappedDiscount);
  const total = subtotal - cappedDiscount + deliveryFee;
  return { subtotal, discountAmount: cappedDiscount, deliveryFee, total };
}
