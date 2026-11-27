// The @cashfreepayments/cashfree-js package ships no type declarations, so we declare the small
// surface we use. If a future version bundles its own types, delete this file.
declare module "@cashfreepayments/cashfree-js" {
  export interface CashfreeCheckoutOptions {
    paymentSessionId: string;
    redirectTarget?: "_self" | "_blank" | "_top" | "_modal" | (string & {}) | HTMLElement;
  }

  export interface CashfreeCheckoutResult {
    error?: { message?: string; code?: string; type?: string };
    redirect?: boolean;
    paymentDetails?: { paymentMessage?: string } & Record<string, unknown>;
  }

  export interface Cashfree {
    checkout(options: CashfreeCheckoutOptions): Promise<CashfreeCheckoutResult>;
  }

  export function load(options: { mode: "sandbox" | "production" }): Promise<Cashfree | null>;
}
