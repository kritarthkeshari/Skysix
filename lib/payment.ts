export type PaymentMethod = "card" | "paypal" | "cod";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  card: "Credit / Debit Card",
  paypal: "PayPal",
  cod: "Cash on Delivery",
};

export interface PaymentRequest {
  method: PaymentMethod;
  amount: number;
  orderId: string;
}

export interface PaymentResult {
  success: boolean;
  orderId: string;
  error?: string;
}

/**
 * DEMO / DEVELOPMENT MODE
 *
 * No real payment gateway is configured for this project. This function
 * simulates a payment provider round-trip so the checkout flow is fully
 * exercisable end to end. To go live, replace the body with a call to a
 * real provider's server-side API (Stripe, PayPal, Razorpay, etc.) behind
 * a Next.js Route Handler — never take card details client-side to a real
 * charge endpoint without PCI-compliant tooling in between.
 */
export async function processPayment(request: PaymentRequest): Promise<PaymentResult> {
  await new Promise((resolve) => setTimeout(resolve, 1400));

  if (request.method === "cod") {
    return { success: true, orderId: request.orderId };
  }

  const simulatedSuccess = Math.random() > 0.08;
  if (!simulatedSuccess) {
    return {
      success: false,
      orderId: request.orderId,
      error: "The payment provider declined this transaction. Please try again or use a different method.",
    };
  }

  return { success: true, orderId: request.orderId };
}

export function generateOrderId(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SKY-${random}`;
}
