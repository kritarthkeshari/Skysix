import mongoose, { Schema, InferSchemaType, Model } from "mongoose";
import { WARRANTY_CLAIM_STATUSES, WARRANTY_RESOLUTIONS } from "@/lib/warranty";

const WarrantyClaimSchema = new Schema(
  {
    claimNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    orderNumber: { type: String, required: true },
    // Position of the claimed line in order.items — an order can hold the same product twice
    // with different variants, so slug alone doesn't identify the unit.
    itemIndex: { type: Number, required: true },
    productSlug: { type: String, required: true },
    productName: { type: String, required: true },
    productImage: { type: String },
    selectedVariants: { type: Schema.Types.Mixed, default: {} },
    issue: { type: String, required: true },
    images: { type: [String], default: [] },
    status: { type: String, enum: WARRANTY_CLAIM_STATUSES, default: "submitted" },
    resolution: { type: String, enum: WARRANTY_RESOLUTIONS },
    refundAmount: { type: Number },
    adminNote: { type: String },
    warrantyExpiresAt: { type: Date, required: true },
    history: {
      type: [{ status: String, note: String, at: { type: Date, default: Date.now } }],
      default: [{ status: "submitted" }],
    },
    // Two-way conversation thread between the customer and support, separate from the status
    // `history` audit trail. Either side can post while the claim is open.
    messages: {
      type: [
        { sender: { type: String, enum: ["customer", "admin"] }, body: String, at: { type: Date, default: Date.now } },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

WarrantyClaimSchema.index({ order: 1, itemIndex: 1 });

export type WarrantyClaimDoc = InferSchemaType<typeof WarrantyClaimSchema> & { _id: mongoose.Types.ObjectId };

export const WarrantyClaim =
  (mongoose.models.WarrantyClaim as Model<WarrantyClaimDoc>) ??
  mongoose.model<WarrantyClaimDoc>("WarrantyClaim", WarrantyClaimSchema);
