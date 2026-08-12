import Razorpay from "razorpay";
import crypto from "crypto";

let client: Razorpay | null = null;

/** Lazily constructed so the app still boots (COD-only) without Razorpay keys configured. */
export function getRazorpayClient(): Razorpay {
  if (client) return client;
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error("RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set. Add them to your environment.");
  }
  client = new Razorpay({ key_id, key_secret });
  return client;
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) throw new Error("RAZORPAY_KEY_SECRET is not set.");
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  return expected === signature;
}

/** Issues a full refund for a captured payment. Amount is in the store's base currency (rupees). */
export async function refundRazorpayPayment(paymentId: string, amount: number): Promise<void> {
  const razorpay = getRazorpayClient();
  await razorpay.payments.refund(paymentId, { amount: Math.round(amount * 100) });
}
