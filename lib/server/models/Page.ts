import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

/** CMS content: About Us, Privacy Policy, Terms, Shipping Policy, Return & Refund Policy, FAQ. */
const PageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true },
    content: { type: String, required: true }, // HTML, rendered with dangerouslySetInnerHTML on trusted admin-authored content
    seoTitle: { type: String },
    seoDescription: { type: String },
  },
  { timestamps: true }
);

export type PageDoc = InferSchemaType<typeof PageSchema> & { _id: mongoose.Types.ObjectId };

export const Page = (mongoose.models.Page as Model<PageDoc>) ?? mongoose.model<PageDoc>("Page", PageSchema);
