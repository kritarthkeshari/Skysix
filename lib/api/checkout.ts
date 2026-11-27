import { apiFetch } from "@/lib/api/client";
import { Order } from "@/lib/orders";
import { PaymentMethod } from "@/lib/payment";

export interface CheckoutItemInput {
  slug: string;
  quantity: number;
  selectedVariants: Record<string, string>;
}

export interface CreateOrderInput {
  addressId?: string;
  address?: {
    name: string;
    mobile: string;
    house: string;
    street: string;
    city: string;
    state: string;
    country: string;
    pinCode: string;
  };
  items: CheckoutItemInput[];
  couponCode?: string;
  paymentMethod: PaymentMethod;
}

export interface CreateOrderResult {
  order: Order;
  /** Present for online (Cashfree) orders — hand to the SDK to open checkout. */
  paymentSessionId?: string;
  paymentMode?: "sandbox" | "production";
}

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  return apiFetch<CreateOrderResult>("/api/orders", { method: "POST", body: JSON.stringify(input) });
}

/** Re-opens payment for an existing unpaid Cashfree order (dismissed checkout or failed attempt). */
export async function retryOrderPayment(orderNumber: string): Promise<CreateOrderResult> {
  return apiFetch<CreateOrderResult>(`/api/orders/${encodeURIComponent(orderNumber)}/retry-payment`, {
    method: "POST",
  });
}

/** Confirms a Cashfree payment server-side (fetches the real order status from Cashfree). */
export async function verifyCashfreePayment(payload: { orderNumber: string }): Promise<{ order: Order }> {
  return apiFetch("/api/payments/cashfree/verify", { method: "POST", body: JSON.stringify(payload) });
}

export async function applyCoupon(
  code: string,
  subtotal: number,
  items: { slug: string; subtotal: number }[]
): Promise<{ code: string; discount: number }> {
  return apiFetch("/api/coupons/apply", { method: "POST", body: JSON.stringify({ code, subtotal, items }) });
}
