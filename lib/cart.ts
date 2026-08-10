import { CartItem } from "@/types/cart";

export const FREE_DELIVERY_THRESHOLD = 150;
export const STANDARD_DELIVERY_FEE = 9.99;

export const PROMO_CODES: Record<string, number> = {
  SKYXIS10: 0.1,
  WELCOME15: 0.15,
};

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

export function getDiscountRate(promoCode: string | null): number {
  if (!promoCode) return 0;
  return PROMO_CODES[promoCode.toUpperCase()] ?? 0;
}

export interface CartTotals {
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
}

export function getCartTotals(items: CartItem[], promoCode: string | null): CartTotals {
  const subtotal = getCartSubtotal(items);
  const discountRate = getDiscountRate(promoCode);
  const discountAmount = subtotal * discountRate;
  const deliveryFee = getDeliveryFee(subtotal - discountAmount);
  const total = subtotal - discountAmount + deliveryFee;
  return { subtotal, discountRate, discountAmount, deliveryFee, total };
}
