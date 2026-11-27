import { load } from "@cashfreepayments/cashfree-js";

export type PaymentMethod = "cashfree" | "cod";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cashfree: "Card / UPI / Net Banking / Wallet",
  cod: "Cash on Delivery",
};

export interface CashfreeCheckoutResult {
  /** The gateway flow ran to a terminal state in the browser (success or declined). */
  completed: boolean;
  /** Set when the SDK reported an error (user closed the modal, payment declined, etc.). */
  error?: string;
}

/**
 * Opens Cashfree Checkout in a modal for the given payment session. Resolves once the modal flow
 * ends; the caller must then confirm the real outcome server-side (the SDK result alone isn't
 * authoritative). `mode` must match the server's Cashfree environment (sandbox/production).
 */
export async function openCashfreeCheckout(params: {
  paymentSessionId: string;
  mode: "sandbox" | "production";
}): Promise<CashfreeCheckoutResult> {
  const cashfree = await load({ mode: params.mode });
  if (!cashfree) throw new Error("Payment gateway failed to load.");

  const result = (await cashfree.checkout({
    paymentSessionId: params.paymentSessionId,
    redirectTarget: "_modal",
  })) as { error?: { message?: string }; redirect?: boolean; paymentDetails?: unknown } | undefined;

  if (result?.error) {
    return { completed: false, error: result.error.message || "Payment was not completed." };
  }
  return { completed: true };
}
