/**
 * Polls the carrier for tracking updates on all in-flight shipments and advances order status
 * accordingly. This is the fallback for the webhook (/api/shipping/webhook) — run it on a schedule
 * (e.g. every 30–60 min) so tracking stays fresh even if a webhook delivery is missed:
 *   npm run sync-shipment-tracking        (needs MONGODB_URI — see .env.example)
 *
 * In mock mode (no Shiprocket credentials) the mock provider reports "in_transit", so this is safe
 * to run in development to exercise the pipeline.
 */
import { config } from "dotenv";
config();
config({ path: ".env.local", override: true });

import { connectDB } from "../lib/server/db";
import { Order } from "../lib/server/models/Order";
import { applyTrackingUpdate } from "../lib/server/order-shipment";
import { notifyOrderStatusChange } from "../lib/server/order-notify";
import { getShippingProvider } from "../lib/server/shipping";
import type { ShipmentStatus } from "../lib/server/shipping/types";
import type { OrderStatus } from "../lib/orders";

const SHIPMENT_TERMINAL: ShipmentStatus[] = ["delivered", "cancelled", "rto", "failed"];
const ORDER_TERMINAL: OrderStatus[] = ["cancelled", "returned", "delivered"];

async function main() {
  await connectDB();
  const provider = getShippingProvider();

  const inFlight = await Order.find({
    "shipment.awb": { $exists: true, $ne: null },
    "shipment.status": { $nin: SHIPMENT_TERMINAL },
    status: { $nin: ORDER_TERMINAL },
  });

  let updated = 0;
  for (const order of inFlight) {
    const awb = order.shipment?.awb;
    if (!awb) continue;
    try {
      const before = order.status;
      const update = await provider.track(awb);
      if (update && applyTrackingUpdate(order, update.status, update.rawStatus, update.location)) {
        await order.save();
        updated++;
        console.log(`${order.orderNumber}: ${awb} → ${update.status} (${update.rawStatus})`);
      } else {
        // Persist lastSyncedAt even when nothing changed.
        await order.save();
      }
      // Email the customer when a carrier update advanced the order's status.
      if (order.status !== before) await notifyOrderStatusChange(order);
    } catch (err) {
      console.error(`Tracking sync failed for ${order.orderNumber} (${awb}):`, err);
    }
  }

  console.log(`sync-shipment-tracking: checked ${inFlight.length} shipment(s), ${updated} updated.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
