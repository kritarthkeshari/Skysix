import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const OrderItemSchema = new Schema(
  {
    productSlug: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    selectedVariants: { type: Schema.Types.Mixed, default: {} },
    subtotal: { type: Number, required: true },
    // Snapshot of the product's warrantyMonths at purchase, so later product edits don't change
    // coverage already sold. No default: older orders lack it and fall back to the product's value.
    warrantyMonths: { type: Number },
  },
  { _id: false }
);

const OrderAddressSchema = new Schema(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    house: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true },
    pinCode: { type: String, required: true },
  },
  { _id: false }
);

export const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
] as const;

export const PAYMENT_STATUSES = ["pending", "successful", "failed", "refunded", "partially_refunded"] as const;

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    email: { type: String, required: true },
    items: { type: [OrderItemSchema], required: true },
    address: { type: OrderAddressSchema, required: true },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    couponCode: { type: String },
    deliveryFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["razorpay", "cod"], required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    status: { type: String, enum: ORDER_STATUSES, default: "placed" },
    statusHistory: {
      type: [{ status: String, at: { type: Date, default: Date.now } }],
      default: [{ status: "placed" }],
    },
    // A post-delivery request the customer can raise once — either a return or a replacement,
    // distinguished by postDeliveryRequestType. Same admin approve/reject workflow either way.
    postDeliveryRequestType: { type: String, enum: ["return", "replacement"] },
    postDeliveryRequestStatus: {
      type: String,
      enum: ["none", "requested", "approved", "rejected"],
      default: "none",
    },
    postDeliveryRequestReason: { type: String },
  },
  { timestamps: true }
);

export type OrderDoc = InferSchemaType<typeof OrderSchema> & { _id: mongoose.Types.ObjectId };

export const Order = (mongoose.models.Order as Model<OrderDoc>) ?? mongoose.model<OrderDoc>("Order", OrderSchema);
