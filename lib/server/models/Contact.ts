import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const ContactSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "read"], default: "new" },
  },
  { timestamps: true }
);

export type ContactDoc = InferSchemaType<typeof ContactSchema> & { _id: mongoose.Types.ObjectId };

export const Contact =
  (mongoose.models.Contact as Model<ContactDoc>) ?? mongoose.model<ContactDoc>("Contact", ContactSchema);
