import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
import { connectDB } from "@/lib/server/db";

/**
 * Singleton document (always _id = "home") holding the editable parts of the
 * homepage — hero copy plus which optional sections are switched on — so an
 * admin can tweak the landing page without a redeploy.
 */
const StatSchema = new Schema(
  { value: { type: String, required: true }, label: { type: String, required: true } },
  { _id: false }
);
const BenefitSchema = new Schema(
  { title: { type: String, required: true }, description: { type: String, required: true } },
  { _id: false }
);

const DEFAULT_STATS = [
  { value: "2026", label: "Year founded" },
  { value: "100%", label: "Engineered in-house" },
  { value: "1", label: "Team, one standard" },
];

const DEFAULT_BENEFITS = [
  {
    title: "Secure Payment",
    description: "Every transaction is encrypted end-to-end, so your payment details stay yours.",
  },
  { title: "Quality Guarantee", description: "Every unit is tested before it ships, backed by a 2-year warranty." },
  {
    title: "Easy Delivery",
    description: "Free delivery on orders over ₹1,500, with tracking from the moment it ships.",
  },
];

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

  // Brand Story section (components/home/BrandStory.tsx)
  brandStoryHeading: {
    type: String,
    default: "Founded in 2026 on a simple idea: audio technology should feel invisible, not intrusive.",
  },
  brandStoryText: {
    type: String,
    default:
      "Every Skyxis product is engineered in-house, from the driver tuning to the ANC firmware — so the sound, the fit, and the feel all come from one team with one standard.",
  },
  brandStoryStats: { type: [StatSchema], default: DEFAULT_STATS },

  // Customer Benefits section (components/home/CustomerBenefits.tsx) — icons are fixed
  // per slot (shield/badge/truck) so only the copy for the 3 existing slots is editable.
  benefits: { type: [BenefitSchema], default: DEFAULT_BENEFITS },
});

export type HomepageContentDoc = InferSchemaType<typeof HomepageContentSchema> & { _id: string };

export const HomepageContent =
  (mongoose.models.HomepageContent as Model<HomepageContentDoc>) ??
  mongoose.model<HomepageContentDoc>("HomepageContent", HomepageContentSchema);

// Plain-object fallback for any doc saved before a field below existed — `.lean()` (see
// getHomepageContent()) returns the document exactly as stored, so it does NOT backfill
// schema defaults for missing fields the way a hydrated Mongoose document would.
export const FIELD_DEFAULTS = {
  heroTitle: "Silence, engineered.\nSound, perfected.",
  heroSubtitle:
    "Skyxis builds premium headphones, earbuds, and accessories designed around one standard: uncompromising audio, invisible technology.",
  statementText: "Engineered with the\nindustry's most advanced\nAdaptive ANC for\nuncompromising silence",
  showDeals: true,
  showTestimonials: true,
  showNewArrivals: true,
  showBestSellers: true,
  showPromoBanner: true,
  showNewsletter: true,
  brandStoryHeading: "Founded in 2026 on a simple idea: audio technology should feel invisible, not intrusive.",
  brandStoryText:
    "Every Skyxis product is engineered in-house, from the driver tuning to the ANC firmware — so the sound, the fit, and the feel all come from one team with one standard.",
  brandStoryStats: DEFAULT_STATS,
  benefits: DEFAULT_BENEFITS,
};

// Returns a plain object (not a live Mongoose document): its array fields (brandStoryStats,
// benefits) get passed straight into client components, and a live document's internal
// circular refs make React's Server Component serializer recurse until the stack overflows.
export async function getHomepageContent(): Promise<HomepageContentDoc> {
  await connectDB();
  const existing = await HomepageContent.findById("home").lean();
  if (existing) return { ...FIELD_DEFAULTS, ...existing } as HomepageContentDoc;
  const created = await HomepageContent.create({ _id: "home" });
  return created.toObject() as HomepageContentDoc;
}
