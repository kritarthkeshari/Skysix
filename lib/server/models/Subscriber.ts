import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const SubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

export type SubscriberDoc = InferSchemaType<typeof SubscriberSchema> & { _id: mongoose.Types.ObjectId };

export const Subscriber =
  (mongoose.models.Subscriber as Model<SubscriberDoc>) ?? mongoose.model<SubscriberDoc>("Subscriber", SubscriberSchema);
