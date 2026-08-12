import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ["percentage", "fixed"], required: true },
    discountValue: { type: Number, required: true },
    // Scope: "all" discounts the whole order; "category"/"product" discount only matching
    // line items (scopeValue holds the category name or product slug respectively) — the
    // PRD's four discount types are percentage/fixed crossed with cart-wide/scoped.
    scopeType: { type: String, enum: ["all", "category", "product"], default: "all" },
    scopeValue: { type: String },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscount: { type: Number },
    startDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },
    usageLimit: { type: Number },
    usedCount: { type: Number, default: 0 },
    customerUsageLimit: { type: Number, default: 1 },
    usedBy: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export type CouponDoc = InferSchemaType<typeof CouponSchema> & { _id: mongoose.Types.ObjectId };

export const Coupon = (mongoose.models.Coupon as Model<CouponDoc>) ?? mongoose.model<CouponDoc>("Coupon", CouponSchema);
