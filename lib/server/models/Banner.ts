import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const BannerSchema = new Schema(
  {
    image: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    ctaText: { type: String },
    ctaUrl: { type: String },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export type BannerDoc = InferSchemaType<typeof BannerSchema> & { _id: mongoose.Types.ObjectId };

export const Banner = (mongoose.models.Banner as Model<BannerDoc>) ?? mongoose.model<BannerDoc>("Banner", BannerSchema);
