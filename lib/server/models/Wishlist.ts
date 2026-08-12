import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const WishlistSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    productSlugs: { type: [String], default: [] },
  },
  { timestamps: true }
);

export type WishlistDoc = InferSchemaType<typeof WishlistSchema> & { _id: mongoose.Types.ObjectId };

export const Wishlist =
  (mongoose.models.Wishlist as Model<WishlistDoc>) ?? mongoose.model<WishlistDoc>("Wishlist", WishlistSchema);
