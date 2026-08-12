import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { getSettings, Settings } from "@/lib/server/models/Settings";
import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async () => {
  await connectDB();
  const settings = await getSettings();
  return jsonOk({
    shippingFee: settings.shippingFee,
    freeShippingThreshold: settings.freeShippingThreshold,
    defaultDeliveryEstimate: settings.defaultDeliveryEstimate,
    taxRatePercent: settings.taxRatePercent,
    deliveryZones: settings.deliveryZones,
  });
});

const settingsSchema = z.object({
  shippingFee: z.number().min(0).optional(),
  freeShippingThreshold: z.number().min(0).optional(),
  defaultDeliveryEstimate: z.string().optional(),
  taxRatePercent: z.number().min(0).max(100).optional(),
  deliveryZones: z
    .array(z.object({ pinPrefix: z.string().min(1), label: z.string().min(1), estimatedDays: z.number().min(1) }))
    .optional(),
});

export const PUT = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const data = await parseBody(request, settingsSchema);
  await connectDB();
  const settings = await Settings.findByIdAndUpdate("store", { $set: data }, { new: true, upsert: true });
  return jsonOk({ settings });
});
