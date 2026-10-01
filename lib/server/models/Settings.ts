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

const FooterLinkSchema = new Schema(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
  },
  { _id: false }
);

const SocialLinksSchema = new Schema(
  {
    youtube: { type: String, default: "" },
    instagram: { type: String, default: "" },
    facebook: { type: String, default: "" },
    linkedin: { type: String, default: "" },
  },
  { _id: false }
);

const DEFAULT_FOOTER_LINKS = [
  { label: "Home", url: "/" },
  { label: "Products", url: "/products" },
  { label: "About Us", url: "/about" },
  { label: "Contact Us", url: "/support" },
  { label: "Support", url: "/support" },
  { label: "Blogs", url: "/blog" },
];

const DEFAULT_POLICY_LINKS = [
  { label: "Shipping", url: "/policies/shipping" },
  { label: "Return", url: "/policies/return" },
  { label: "Privacy Policy", url: "/policies/privacy-policy" },
  { label: "Terms & Conditions", url: "/policies/terms-conditions" },
  { label: "Battery Replacement", url: "/policies/battery-replacement" },
  { label: "Warranty Information", url: "/policies/warranty-information" },
];

export const DEFAULT_SETTINGS = {
  shippingFee: 99,
  freeShippingThreshold: 1500,
  defaultDeliveryEstimate: "3-5 business days",
  taxRatePercent: 0,
  deliveryZones: [] as { pinPrefix: string; label: string; estimatedDays: number }[],
  logoUrl: "",
  contactAddress: "Remote-first team,\nWorldwide shipping,\nSupport in English",
  contactHours: "Working hours: Mon–Fri, 9am–6pm EST",
  contactEmail: "support@skyxis.com",
  copyrightText: "Copyright © 2026, Skyxis Labs. All Rights Reserved.",
  socialLinks: { youtube: "", instagram: "", facebook: "", linkedin: "" },
  footerLinks: DEFAULT_FOOTER_LINKS,
  policyLinks: DEFAULT_POLICY_LINKS,
};

const SettingsSchema = new Schema({
  _id: { type: String, default: "store" },
  shippingFee: { type: Number, default: 99 },
  freeShippingThreshold: { type: Number, default: 1500 },
  defaultDeliveryEstimate: { type: String, default: "3-5 business days" },
  deliveryZones: { type: [DeliveryZoneSchema], default: [] },
  taxRatePercent: { type: Number, default: 0 },

  // Site branding + footer content, editable from the admin panel.
  logoUrl: { type: String, default: "" },
  contactAddress: { type: String, default: "Remote-first team,\nWorldwide shipping,\nSupport in English" },
  contactHours: { type: String, default: "Working hours: Mon–Fri, 9am–6pm EST" },
  contactEmail: { type: String, default: "support@skyxis.com" },
  copyrightText: { type: String, default: "Copyright © 2026, Skyxis Labs. All Rights Reserved." },
  socialLinks: { type: SocialLinksSchema, default: {} },
  footerLinks: { type: [FooterLinkSchema], default: DEFAULT_FOOTER_LINKS },
  policyLinks: { type: [FooterLinkSchema], default: DEFAULT_POLICY_LINKS },
});

export type SettingsDoc = InferSchemaType<typeof SettingsSchema> & { _id: string };

export const Settings =
  (mongoose.models.Settings as Model<SettingsDoc>) ?? mongoose.model<SettingsDoc>("Settings", SettingsSchema);

export async function getSettings(): Promise<SettingsDoc> {
  const existing = await Settings.findById("store");
  if (existing) return existing;
  return Settings.create({ _id: "store" });
}
