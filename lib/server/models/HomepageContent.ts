import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
import { connectDB } from "@/lib/server/db";

/**
 * Singleton document (always _id = "home") holding the editable parts of the
 * homepage — hero copy plus which optional sections are switched on — so an
 * admin can tweak the landing page without a redeploy.
 */
const HomepageContentSchema = new Schema({
  _id: { type: String, default: "home" },
  heroTitle: { type: String, default: "Silence, engineered.\nSound, perfected." },
  heroSubtitle: {
    type: String,
    default:
      "Skyxis builds premium headphones, earbuds, and accessories designed around one standard: uncompromising audio, invisible technology.",
  },
  statementText: {
    type: String,
    default: "Engineered with the\nindustry's most advanced\nAdaptive ANC for\nuncompromising silence",
  },
  showDeals: { type: Boolean, default: true },
  showTestimonials: { type: Boolean, default: true },
  showNewArrivals: { type: Boolean, default: true },
  showBestSellers: { type: Boolean, default: true },
  showPromoBanner: { type: Boolean, default: true },
  showNewsletter: { type: Boolean, default: true },
});

export type HomepageContentDoc = InferSchemaType<typeof HomepageContentSchema> & { _id: string };

export const HomepageContent =
  (mongoose.models.HomepageContent as Model<HomepageContentDoc>) ??
  mongoose.model<HomepageContentDoc>("HomepageContent", HomepageContentSchema);

export async function getHomepageContent(): Promise<HomepageContentDoc> {
  await connectDB();
  const existing = await HomepageContent.findById("home");
  if (existing) return existing;
  return HomepageContent.create({ _id: "home" });
}
