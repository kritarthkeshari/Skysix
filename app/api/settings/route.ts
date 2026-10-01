import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { getSettings, Settings, DEFAULT_SETTINGS } from "@/lib/server/models/Settings";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async () => {
  try {
    await connectDB();
    const settings = await getSettings();
    return jsonOk({
      shippingFee: settings.shippingFee,
      freeShippingThreshold: settings.freeShippingThreshold,
      defaultDeliveryEstimate: settings.defaultDeliveryEstimate,
      taxRatePercent: settings.taxRatePercent,
      deliveryZones: settings.deliveryZones,
      logoUrl: settings.logoUrl,
      contactAddress: settings.contactAddress,
      contactHours: settings.contactHours,
      contactEmail: settings.contactEmail,
      copyrightText: settings.copyrightText,
      socialLinks: settings.socialLinks,
      footerLinks: settings.footerLinks,
      policyLinks: settings.policyLinks,
    });
  } catch (err) {
    console.warn("DB connection error in /api/settings, returning defaults:", (err as Error)?.message);
    return jsonOk(DEFAULT_SETTINGS);
  }
});

const footerLinkSchema = z.object({ label: z.string().min(1), url: z.string().min(1) });

const settingsSchema = z.object({
  shippingFee: z.number().min(0).optional(),
  freeShippingThreshold: z.number().min(0).optional(),
  defaultDeliveryEstimate: z.string().optional(),
  taxRatePercent: z.number().min(0).max(100).optional(),
  deliveryZones: z
    .array(z.object({ pinPrefix: z.string().min(1), label: z.string().min(1), estimatedDays: z.number().min(1) }))
    .optional(),
  logoUrl: z.string().optional(),
  contactAddress: z.string().optional(),
  contactHours: z.string().optional(),
  contactEmail: z.string().optional(),
  copyrightText: z.string().optional(),
  socialLinks: z
    .object({
      youtube: z.string().optional(),
      instagram: z.string().optional(),
      facebook: z.string().optional(),
      linkedin: z.string().optional(),
    })
    .optional(),
  footerLinks: z.array(footerLinkSchema).optional(),
  policyLinks: z.array(footerLinkSchema).optional(),
});

export const PUT = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, settingsSchema);
  await connectDB();
  const settings = await Settings.findByIdAndUpdate("store", { $set: data }, { new: true, upsert: true });
  return jsonOk({ settings });
});
