import { isCarrierLive } from "@/lib/server/shipping/config";
import { MockShippingProvider } from "@/lib/server/shipping/mock";
import { ShiprocketProvider } from "@/lib/server/shipping/shiprocket";
import type { ShippingProvider } from "@/lib/server/shipping/types";

let provider: ShippingProvider | null = null;

/** The active shipping provider: Shiprocket when fully configured, otherwise the mock. */
export function getShippingProvider(): ShippingProvider {
  if (provider) return provider;
  provider = isCarrierLive() ? new ShiprocketProvider() : new MockShippingProvider();
  return provider;
}

export { isCarrierLive, shippingConfig } from "@/lib/server/shipping/config";
export type * from "@/lib/server/shipping/types";
