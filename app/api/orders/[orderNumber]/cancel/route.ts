import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { serializeOrder } from "@/lib/server/serialize";
import { adjustStock } from "@/lib/server/stock";
import { applyOrderRefund } from "@/lib/server/order-refund";
import { notifyOrderStatusChange } from "@/lib/server/order-notify";
import { getShippingProvider } from "@/lib/server/shipping";

const CANCELLABLE_STATUSES = ["placed", "confirmed", "processing"];

type Params = Promise<{ orderNumber: string }>;

export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { orderNumber } = await params;
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    throw new ApiError(400, `Orders that are already ${order.status.replace("_", " ")} can't be cancelled.`);
  }

  order.status = "cancelled";
  order.statusHistory.push({ status: "cancelled", at: new Date() });

  // Cancel the carrier shipment if one was already created. Best-effort: a carrier failure is
  // recorded on the shipment but doesn't block the order cancellation or refund.
  if (order.shipment?.shipmentId && order.shipment.status !== "cancelled") {
    try {
      await getShippingProvider().cancelShipment({
        shipmentId: order.shipment.shipmentId,
        carrierOrderId: order.shipment.carrierOrderId ?? undefined,
        awb: order.shipment.awb ?? undefined,
      });
      order.shipment.status = "cancelled";
      order.shipment.trackingHistory.push({ status: "cancelled", rawStatus: "Order cancelled", at: new Date() });
    } catch (err) {
      order.shipment.error = err instanceof Error ? err.message : String(err);
      console.error(`Shipment cancellation failed for order ${order.orderNumber}:`, err);
    }
  }

  // Refund if paid; a gateway failure is recorded on the order (refundStatus "failed") rather than
  // blocking the cancellation, so the owed refund stays visible and retryable.
  await applyOrderRefund(order);
  await order.save();

  // Tell the customer it's cancelled (and, if applicable, that a refund is on the way).
  await notifyOrderStatusChange(order);

  // Restock cancelled items.
  for (const item of order.items) {
    await adjustStock(item.productSlug, item.quantity, "cancellation", `Order ${order.orderNumber} cancelled`);
  }

  return jsonOk({ order: serializeOrder(order) });
});
