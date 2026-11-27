import crypto from "crypto";

/**
 * Cashfree Payment Gateway (PG) server helpers. Talks to the REST API with the merchant's
 * App ID / Secret Key; defaults to the sandbox so test keys work out of the box. All request/
 * response field names follow the x-api-version pinned in CASHFREE_API_VERSION (default 2023-08-01).
 */

function config() {
  const appId = process.env.CASHFREE_APP_ID;
  const secret = process.env.CASHFREE_SECRET_KEY;
  const apiVersion = process.env.CASHFREE_API_VERSION || "2023-08-01";
  const env = (process.env.CASHFREE_ENV || "sandbox").toLowerCase();
  const baseUrl = env === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
  return { appId, secret, apiVersion, env, baseUrl };
}

/** Whether online payments can run (keys present). COD works regardless. */
export function isCashfreeConfigured(): boolean {
  const { appId, secret } = config();
  return Boolean(appId && secret);
}

/** The mode string the browser SDK's load() needs — must match the server's environment. */
export function cashfreeMode(): "sandbox" | "production" {
  return config().env === "production" ? "production" : "sandbox";
}

function authHeaders(): Record<string, string> {
  const { appId, secret, apiVersion } = config();
  if (!appId || !secret) throw new Error("CASHFREE_APP_ID / CASHFREE_SECRET_KEY are not set.");
  return {
    "Content-Type": "application/json",
    "x-api-version": apiVersion,
    "x-client-id": appId,
    "x-client-secret": secret,
  };
}

async function cfRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { baseUrl } = config();
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init.headers ?? {}) },
  });
  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const msg =
      (json as { message?: string; error_description?: string })?.message ||
      (json as { error_description?: string })?.error_description ||
      text ||
      `HTTP ${res.status}`;
    throw new Error(`Cashfree ${path} failed (${res.status}): ${String(msg).slice(0, 300)}`);
  }
  return json as T;
}

export interface CashfreeOrder {
  cf_order_id: string;
  order_id: string;
  payment_session_id: string;
  order_status: string;
  order_amount: number;
}

export interface CreateCashfreeOrderInput {
  /** Our unique id for this payment attempt (3–45 chars, alnum/_/- ). */
  orderId: string;
  amount: number;
  customer: { id: string; name: string; email: string; phone: string };
  returnUrl?: string;
  /** Must be https; omit for local/http so order creation isn't rejected. */
  notifyUrl?: string;
}

/** Creates a gateway order and returns the payment_session_id the browser SDK opens checkout with. */
export async function createCashfreeOrder(input: CreateCashfreeOrderInput): Promise<CashfreeOrder> {
  const order_meta: Record<string, string> = {};
  if (input.returnUrl) order_meta.return_url = input.returnUrl;
  if (input.notifyUrl && input.notifyUrl.startsWith("https://")) order_meta.notify_url = input.notifyUrl;

  return cfRequest<CashfreeOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({
      order_id: input.orderId,
      order_amount: Number(input.amount.toFixed(2)),
      order_currency: "INR",
      customer_details: {
        customer_id: input.customer.id,
        customer_name: input.customer.name,
        customer_email: input.customer.email,
        customer_phone: input.customer.phone,
      },
      ...(Object.keys(order_meta).length ? { order_meta } : {}),
    }),
  });
}

export interface CashfreeOrderStatus {
  order_id: string;
  order_status: string; // ACTIVE | PAID | EXPIRED | TERMINATED | TERMINATION_REQUESTED
  order_amount: number;
  order_currency: string;
}

export async function fetchCashfreeOrder(orderId: string): Promise<CashfreeOrderStatus> {
  return cfRequest<CashfreeOrderStatus>(`/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
}

export interface CashfreePayment {
  cf_payment_id: string | number;
  payment_status: string; // SUCCESS | FAILED | PENDING | ...
  payment_amount: number;
}

export async function fetchCashfreePayments(orderId: string): Promise<CashfreePayment[]> {
  const data = await cfRequest<CashfreePayment[]>(`/orders/${encodeURIComponent(orderId)}/payments`, { method: "GET" });
  return Array.isArray(data) ? data : [];
}

export interface CashfreeRefund {
  cf_refund_id: string | number;
  refund_id: string;
  refund_status: string; // SUCCESS | PENDING | ONHOLD | CANCELLED
  refund_amount: number;
}

/** Issues a refund against a Cashfree order. `amount` is in rupees; `refundId` must be unique. */
export async function refundCashfreePayment(
  orderId: string,
  amount: number,
  refundId: string
): Promise<CashfreeRefund> {
  return cfRequest<CashfreeRefund>(`/orders/${encodeURIComponent(orderId)}/refunds`, {
    method: "POST",
    body: JSON.stringify({
      refund_amount: Number(amount.toFixed(2)),
      refund_id: refundId,
      refund_note: "Order refund",
    }),
  });
}

function safeEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch {
    return false;
  }
}

/**
 * Verifies a Cashfree webhook. The signature is base64(HMAC-SHA256(timestamp + rawBody, secretKey))
 * computed over the EXACT raw request bytes (never the re-serialized JSON). Uses the client secret.
 */
export function verifyCashfreeWebhookSignature(rawBody: string, signature: string, timestamp: string): boolean {
  const { secret } = config();
  if (!secret) throw new Error("CASHFREE_SECRET_KEY is not set.");
  if (!signature || !timestamp) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(timestamp + rawBody)
    .digest("base64");
  return safeEqual(expected, signature);
}

/** Normalizes a free-text phone to the 10-digit form Cashfree expects (drops +91/country code). */
export function toCashfreePhone(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}
