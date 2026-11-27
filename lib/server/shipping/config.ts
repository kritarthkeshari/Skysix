/** Central read of shipping-related environment configuration. All optional — absent = mock mode. */
export function shippingConfig() {
  const email = process.env.SHIPROCKET_EMAIL || "";
  const password = process.env.SHIPROCKET_PASSWORD || "";
  return {
    originPinCode: process.env.SHIP_ORIGIN_PINCODE || "",
    pickupLocation: process.env.SHIPROCKET_PICKUP_LOCATION || "Primary",
    defaultWeightKg: Number(process.env.SHIP_DEFAULT_WEIGHT_KG) || 0.5,
    shiprocket: {
      email,
      password,
      channelId: process.env.SHIPROCKET_CHANNEL_ID || "",
      webhookToken: process.env.SHIPROCKET_WEBHOOK_TOKEN || "",
    },
  };
}

/**
 * True when a real carrier (Shiprocket) is fully configured. When false the app runs in mock mode:
 * shipments can still be created/tracked end-to-end against the mock provider, but checkout keeps
 * its flat-fee/zone pricing instead of asking the carrier for live rates and serviceability.
 */
export function isCarrierLive(): boolean {
  const c = shippingConfig();
  return Boolean(c.shiprocket.email && c.shiprocket.password && c.originPinCode);
}
