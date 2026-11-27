import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { applyTrackingUpdate, createOrderShipment } from "@/lib/server/order-shipment";
import { notifyOrderStatusChange } from "@/lib/server/order-notify";
import { getShippingProvider } from "@/lib/server/shipping";

type Params = Promise<{ orderNumber: string }>;

async function loadOrder(orderNumber: string) {
  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  return order;
}

/** Create a carrier shipment (AWB + label) for the order. Admin only. */
export const POST = withApiHandler(async (_request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { orderNumber } = await params;
  await connectDB();
  const order = await loadOrder(orderNumber);

  if (order.status === "cancelled" || order.status === "returned") {
    throw new ApiError(400, "This order is cancelled/returned and can't be shipped.");
  }
  if (order.paymentMethod === "cashfree" && order.paymentStatus !== "successful") {
    throw new ApiError(400, "Collect payment before shipping this prepaid order.");
  }
  if (order.shipment?.shipmentId) throw new ApiError(409, "A shipment already exists for this order.");

  const before = order.status;
  try {
    await createOrderShipment(order);
  } catch (err) {
    throw new ApiError(502, err instanceof Error ? err.message : "Couldn't create the shipment.");
  }
  await order.save();
  if (order.status !== before) await notifyOrderStatusChange(order);
  return jsonOk({ order: serializeOrder(order) });
});

/** Re-sync tracking from the carrier for this order's shipment. Admin only. */
export const PATCH = withApiHandler(async (_request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { orderNumber } = await params;
  await connectDB();
  const order = await loadOrder(orderNumber);

  if (!order.shipment?.awb) throw new ApiError(400, "No tracking number yet for this order.");
  const before = order.status;
  try {
    const update = await getShippingProvider().track(order.shipment.awb);
    if (update) applyTrackingUpdate(order, update.status, update.rawStatus, update.location);
  } catch (err) {
    throw new ApiError(502, err instanceof Error ? err.message : "Couldn't fetch tracking.");
  }
  await order.save();
  if (order.status !== before) await notifyOrderStatusChange(order);
  return jsonOk({ order: serializeOrder(order) });
});

/** Cancel the carrier shipment (does not cancel the order itself). Admin only. */
export const DELETE = withApiHandler(async (_request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { orderNumber } = await params;
  await connectDB();
  const order = await loadOrder(orderNumber);

  if (!order.shipment?.shipmentId) throw new ApiError(400, "There's no shipment to cancel.");
  try {
    await getShippingProvider().cancelShipment({
      shipmentId: order.shipment.shipmentId,
      carrierOrderId: order.shipment.carrierOrderId ?? undefined,
      awb: order.shipment.awb ?? undefined,
    });
  } catch (err) {
    throw new ApiError(502, err instanceof Error ? err.message : "Couldn't cancel the shipment.");
  }
  order.shipment.status = "cancelled";
  order.shipment.lastSyncedAt = new Date();
  order.shipment.trackingHistory.push({ status: "cancelled", rawStatus: "Cancelled by admin", at: new Date() });
  await order.save();
  return jsonOk({ order: serializeOrder(order) });
});
