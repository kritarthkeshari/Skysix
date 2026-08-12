import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

/**
 * Singleton document (always _id = "store") holding store-wide config the admin
 * can change without a redeploy: shipping and tax. Read with getSettings() below,
 * which creates the default row on first read so callers never handle "missing".
 */
const DeliveryZoneSchema = new Schema(
  {
    pinPrefix: { type: String, required: true },
    label: { type: String, required: true },
    estimatedDays: { type: Number, required: true, default: 5 },
  },
  { _id: false }
);

const SettingsSchema = new Schema({
  _id: { type: String, default: "store" },
  shippingFee: { type: Number, default: 99 },
  freeShippingThreshold: { type: Number, default: 1500 },
  defaultDeliveryEstimate: { type: String, default: "3-5 business days" },
  deliveryZones: { type: [DeliveryZoneSchema], default: [] },
  taxRatePercent: { type: Number, default: 0 },
});

export type SettingsDoc = InferSchemaType<typeof SettingsSchema> & { _id: string };

export const Settings =
  (mongoose.models.Settings as Model<SettingsDoc>) ?? mongoose.model<SettingsDoc>("Settings", SettingsSchema);

export async function getSettings(): Promise<SettingsDoc> {
  const existing = await Settings.findById("store");
  if (existing) return existing;
  return Settings.create({ _id: "store" });
}
