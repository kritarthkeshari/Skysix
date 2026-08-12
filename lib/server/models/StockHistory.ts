import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const StockHistorySchema = new Schema(
  {
    productSlug: { type: String, required: true },
    change: { type: Number, required: true }, // positive = added, negative = removed
    resultingStock: { type: Number, required: true },
    reason: { type: String, enum: ["order", "cancellation", "manual_adjustment", "initial"], required: true },
    note: { type: String },
  },
  { timestamps: true }
);

export type StockHistoryDoc = InferSchemaType<typeof StockHistorySchema> & { _id: mongoose.Types.ObjectId };

export const StockHistory =
  (mongoose.models.StockHistory as Model<StockHistoryDoc>) ??
  mongoose.model<StockHistoryDoc>("StockHistory", StockHistorySchema);
