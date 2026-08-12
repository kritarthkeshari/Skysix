export type PaymentMethod = "razorpay" | "cod";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  razorpay: "Card / UPI / Net Banking",
  cod: "Cash on Delivery",
};

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => { open: () => void };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Razorpay can only load in the browser."));
  if (window.Razorpay) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Couldn't load the payment gateway. Check your connection and try again."));
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/** Opens Razorpay Checkout and resolves with the payment fields our /verify endpoint needs. */
export async function openRazorpayCheckout(params: {
  keyId: string;
  amount: number;
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
}): Promise<{ razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string } | null> {
  await loadRazorpayScript();
  if (!window.Razorpay) throw new Error("Payment gateway failed to load.");

  return new Promise((resolve) => {
    const rzp = new window.Razorpay!({
      key: params.keyId,
      amount: Math.round(params.amount * 100),
      currency: "INR",
      name: "Skyxis",
      description: "Order payment",
      order_id: params.orderId,
      prefill: { name: params.customerName, email: params.customerEmail, contact: params.customerPhone },
      theme: { color: "#1b5cb8" },
      handler: (response) => resolve(response),
      modal: { ondismiss: () => resolve(null) },
    });
    rzp.open();
  });
}
