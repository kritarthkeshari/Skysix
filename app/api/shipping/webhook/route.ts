import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { applyTrackingUpdate } from "@/lib/server/order-shipment";
import { notifyOrderStatusChange } from "@/lib/server/order-notify";
import { shippingConfig } from "@/lib/server/shipping";
import { normalizeCarrierStatus } from "@/lib/server/shipping/status-map";

/**
 * Carrier tracking webhook (Shiprocket). Configure it in the Shiprocket dashboard pointing at
 * `<SITE_URL>/api/shipping/webhook` with a token; set the same value as SHIPROCKET_WEBHOOK_TOKEN
 * and Shiprocket sends it as the `x-api-key` header, which we check here.
 *
 * Each delivery maps the carrier's status onto our order flow and appends to the shipment's
 * tracking history, so order status advances automatically without an admin clicking through it.
 * Unknown AWBs are acknowledged (not errored) so the carrier doesn't retry forever.
 */
export const POST = withApiHandler(async (request: Request) => {
  const expected = shippingConfig().shiprocket.webhookToken;
  if (expected && request.headers.get("x-api-key") !== expected) {
    throw new ApiError(401, "Invalid webhook token.");
  }

  let body: { awb?: string | number; current_status?: string; location?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    throw new ApiError(400, "Webhook body must be valid JSON.");
  }

  const awb = body.awb != null ? String(body.awb) : "";
  const rawStatus = body.current_status ? String(body.current_status) : "";
  if (!awb || !rawStatus) return jsonOk({ received: true });

  await connectDB();
  const order = await Order.findOne({ "shipment.awb": awb });
  if (order) {
    const before = order.status;
    applyTrackingUpdate(
      order,
      normalizeCarrierStatus(rawStatus),
      rawStatus,
      body.location ? String(body.location) : undefined
    );
    await order.save();
    if (order.status !== before) await notifyOrderStatusChange(order);
  }

  return jsonOk({ received: true });
});
