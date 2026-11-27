import { connectDB } from "@/lib/server/db";
import { getSettings } from "@/lib/server/models/Settings";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { getShippingProvider, isCarrierLive, shippingConfig } from "@/lib/server/shipping";

/**
 * Checkout pre-check: can we deliver to a given PIN/ZIP? When a live carrier is configured this
 * asks it directly; otherwise it falls back to the admin-configured delivery zones (and if no zones
 * are set, treats everywhere as serviceable, matching the storefront's default behaviour).
 */
export const GET = withApiHandler(async (request: Request) => {
  const { searchParams } = new URL(request.url);
  const pin = (searchParams.get("pin") || "").trim();
  if (!/^\d{4,10}$/.test(pin)) throw new ApiError(400, "Enter a valid PIN/ZIP code.");

  if (isCarrierLive()) {
    try {
      const cfg = shippingConfig();
      const result = await getShippingProvider().checkServiceability(
        cfg.originPinCode,
        pin,
        cfg.defaultWeightKg,
        false
      );
      return jsonOk(result);
    } catch (err) {
      console.error("Serviceability check failed:", err);
      // Don't block the customer on a carrier outage — fall through to zone-based logic.
    }
  }

  await connectDB();
  const settings = await getSettings();
  if (settings.deliveryZones.length === 0) {
    return jsonOk({ serviceable: true });
  }
  const zone = settings.deliveryZones
    .filter((z) => pin.startsWith(z.pinPrefix))
    .sort((a, b) => b.pinPrefix.length - a.pinPrefix.length)[0];
  return jsonOk({ serviceable: Boolean(zone), estimatedDays: zone?.estimatedDays });
});
