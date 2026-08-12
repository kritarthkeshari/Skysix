import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const ReviewSchema = new Schema(
  {
    productSlug: { type: String, required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    author: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    body: { type: String, required: true },
    images: { type: [String], default: [] },
    verifiedPurchase: { type: Boolean, default: false },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    helpfulCount: { type: Number, default: 0 },
    helpfulBy: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true }
);

export type ReviewDoc = InferSchemaType<typeof ReviewSchema> & { _id: mongoose.Types.ObjectId };

export const Review = (mongoose.models.Review as Model<ReviewDoc>) ?? mongoose.model<ReviewDoc>("Review", ReviewSchema);
