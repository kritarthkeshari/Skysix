import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const FaqItemSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export type FaqItemDoc = InferSchemaType<typeof FaqItemSchema> & { _id: mongoose.Types.ObjectId };

export const FaqItem =
  (mongoose.models.FaqItem as Model<FaqItemDoc>) ?? mongoose.model<FaqItemDoc>("FaqItem", FaqItemSchema);
