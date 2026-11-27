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

export const REFUND_STATUSES = ["none", "pending", "processed", "failed"] as const;

export const SHIPMENT_STATUSES = [
  "created",
  "awb_assigned",
  "pickup_scheduled",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "rto",
  "cancelled",
  "failed",
] as const;

// A carrier shipment attached to an order once it's handed to the shipping provider. Absent until
// an admin (or automation) creates the shipment. trackingHistory is an append-only log of carrier
// updates received via webhook or the tracking poll.
const ShipmentSchema = new Schema(
  {
    provider: { type: String, required: true },
    shipmentId: { type: String, required: true },
    carrierOrderId: { type: String },
    awb: { type: String },
    courierName: { type: String },
    labelUrl: { type: String },
    trackingUrl: { type: String },
    status: { type: String, enum: SHIPMENT_STATUSES, default: "created" },
    trackingHistory: {
      type: [
        {
          status: { type: String, enum: SHIPMENT_STATUSES },
          rawStatus: String,
          // City/hub the carrier reported this event from, when available (surfaced in the timeline).
          location: String,
          at: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
    lastSyncedAt: { type: Date },
    error: { type: String },
  },
  { _id: false }
);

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
    paymentMethod: { type: String, enum: ["cashfree", "cod"], required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    // Our unique order_id sent to Cashfree for the current payment attempt (regenerated on retry),
    // plus Cashfree's own ids once known. Webhooks/verification match on cashfreeOrderId.
    cashfreeOrderId: { type: String },
    cfOrderId: { type: String },
    cfPaymentId: { type: String },
    // Amount the gateway actually captured (in rupees), confirmed server-side at verification.
    // Lets us detect a mismatch between what was paid and the order total.
    amountPaid: { type: Number },
    // Refund lifecycle, tracked separately from paymentStatus so a *failed* gateway refund stays
    // visible and actionable instead of being silently swallowed. "pending" = refund initiated at
    // the gateway but not yet settled (reconciled to "processed" by the refund.processed webhook).
    refundStatus: { type: String, enum: REFUND_STATUSES, default: "none" },
    refundId: { type: String },
    refundAmount: { type: Number },
    refundedAt: { type: Date },
    refundError: { type: String },
    shipment: { type: ShipmentSchema },
    // Estimated delivery date, computed at order creation from the destination's delivery zone (or
    // the store's default estimate). Shown to the customer as "Arriving by …" until delivered.
    estimatedDeliveryAt: { type: Date },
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
