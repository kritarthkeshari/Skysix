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
  razorpayOrderId?: string;
  keyId?: string;
}

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  return apiFetch<CreateOrderResult>("/api/orders", { method: "POST", body: JSON.stringify(input) });
}

export async function verifyRazorpayPayment(payload: {
  orderNumber: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ order: Order }> {
  return apiFetch("/api/payments/razorpay/verify", { method: "POST", body: JSON.stringify(payload) });
}

export async function applyCoupon(
  code: string,
  subtotal: number,
  items: { slug: string; subtotal: number }[]
): Promise<{ code: string; discount: number }> {
  return apiFetch("/api/coupons/apply", { method: "POST", body: JSON.stringify({ code, subtotal, items }) });
}
