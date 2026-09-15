import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
import { connectDB } from "@/lib/server/db";

/**
 * Singleton document (always _id = "about") holding the editable parts of the About
 * page beyond its hero title/intro (which stay on the generic Page/"about" CMS doc,
 * shared with the other plain-text legal pages) — the mission statement, values grid,
 * and alternating image/content story blocks, all admin-editable so no part of the
 * page needs a redeploy.
 */
const StoryBlockSchema = new Schema(
  {
    image: { type: String, required: true },
    alt: { type: String, default: "" },
    heading: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

export const ABOUT_VALUE_ICONS = ["shield", "sparkles", "leaf", "users", "award", "heart", "zap", "globe"] as const;

const ValueSchema = new Schema(
  {
    icon: { type: String, enum: ABOUT_VALUE_ICONS, default: "sparkles" },
    title: { type: String, required: true },
    description: { type: String, required: true },
  },
  { _id: false }
);

const DEFAULT_STORY_BLOCKS = [
  {
    image: "/assets/skyxis-pulse-3.jpg",
    alt: "Skyxis Pulse headphones resting in soft afternoon light",
    heading: "Crafted for the everyday.",
    text: "Every Skyxis product starts as a question: what would this feel like after a thousand hours of use? We design for the mornings, the commutes, and the quiet evenings in between — not just the unboxing.",
  },
  {
    image: "/assets/skyxis-buds-pro-3.jpg",
    alt: "Skyxis Buds Pro earbuds and charging case",
    heading: "Engineered from the inside out.",
    text: "Behind every driver, hinge, and charging contact is a team that refused to ship the easy version. We iterate on the parts you'll never see so the parts you do feel effortless.",
  },
  {
    image: "/assets/skyxis-pulse-4.jpg",
    alt: "Skyxis Pulse headphones from three angles",
    heading: "Details that disappear.",
    text: "The best technology gets out of your way. Adaptive ANC, multipoint switching, and all-day comfort are engineered to work silently in the background, so all that's left is the sound.",
  },
];

const DEFAULT_VALUES = [
  {
    icon: "shield",
    title: "Uncompromising Quality",
    description:
      "We source the highest-grade materials and custom-tune every driver to ensure studio-grade audio reproduction, no matter where you are.",
  },
  {
    icon: "sparkles",
    title: "Invisible Technology",
    description:
      "Technology should serve the user, not the other way around. Our Adaptive ANC and Multipoint systems work autonomously so you never have to think about them.",
  },
  {
    icon: "leaf",
    title: "Sustainable Future",
    description:
      "From our easily replaceable battery architectures to our recycled aluminum chassis, we design our products to last a lifetime, not a season.",
  },
  {
    icon: "users",
    title: "Human-Centric",
    description:
      "Every curve, button, and ear pad is meticulously crafted through thousands of hours of ergonomic testing to feel like an extension of yourself.",
  },
];

const AboutContentSchema = new Schema({
  _id: { type: String, default: "about" },
  missionHeading: {
    type: String,
    default: "To seamlessly integrate uncompromising acoustic engineering with effortless, human-centric design.",
  },
  storyBlocks: { type: [StoryBlockSchema], default: DEFAULT_STORY_BLOCKS },
  values: { type: [ValueSchema], default: DEFAULT_VALUES },
});

export type AboutContentDoc = InferSchemaType<typeof AboutContentSchema> & { _id: string };

export const AboutContent =
  (mongoose.models.AboutContent as Model<AboutContentDoc>) ??
  mongoose.model<AboutContentDoc>("AboutContent", AboutContentSchema);

// Plain-object fallback for any doc saved before a field below existed — `.lean()` below
// returns the document exactly as stored, so it does NOT backfill schema defaults for
// missing fields the way a hydrated Mongoose document would.
const FIELD_DEFAULTS = {
  missionHeading: "To seamlessly integrate uncompromising acoustic engineering with effortless, human-centric design.",
  storyBlocks: DEFAULT_STORY_BLOCKS,
  values: DEFAULT_VALUES,
};

// Returns a plain object (not a live Mongoose document) — see getHomepageContent() for why:
// its array fields go straight into a client component, and a live document's circular
// internal refs make React's Server Component serializer recurse until the stack overflows.
export async function getAboutContent(): Promise<AboutContentDoc> {
  await connectDB();
  const existing = await AboutContent.findById("about").lean();
  if (existing) return { ...FIELD_DEFAULTS, ...existing } as AboutContentDoc;
  const created = await AboutContent.create({ _id: "about" });
  return created.toObject() as AboutContentDoc;
}
