/**
 * Expires abandoned prepaid (Cashfree) orders that were never paid and releases the stock they
 * reserved at placement. Stock is reserved when an order is created — not when payment succeeds —
 * so a dismissed or failed checkout would otherwise hold inventory forever.
 *
 * Run on a schedule (e.g. a cron every 15–30 min):
 *   npm run expire-stale-orders           (needs MONGODB_URI — see .env.example)
 *
 * Stale = Cashfree order, still "placed", payment pending/failed, created before the cutoff.
 * Cutoff defaults to 60 minutes; override with STALE_ORDER_MINUTES. Kept generous so a payment
 * still mid-flight (or a webhook arriving late) isn't cancelled out from under the customer.
 */
import { config } from "dotenv";
// Mirrors Next.js's own env precedence: .env first, then .env.local overrides it.
config();
config({ path: ".env.local", override: true });

import { connectDB } from "../lib/server/db";
import { Order } from "../lib/server/models/Order";
import { adjustStock } from "../lib/server/stock";

async function main() {
  await connectDB();

  const minutes = Number(process.env.STALE_ORDER_MINUTES) || 60;
  const cutoff = new Date(Date.now() - minutes * 60_000);

  const stale = await Order.find({
    paymentMethod: "cashfree",
    status: "placed",
    paymentStatus: { $in: ["pending", "failed"] },
    createdAt: { $lt: cutoff },
  });

  for (const order of stale) {
    order.status = "cancelled";
    order.statusHistory.push({ status: "cancelled", at: new Date() });
    await order.save();

    for (const item of order.items) {
      await adjustStock(item.productSlug, item.quantity, "cancellation", `Order ${order.orderNumber} expired (unpaid)`);
    }
    console.log(`Expired ${order.orderNumber} — released ${order.items.length} line(s) of reserved stock.`);
  }

  console.log(`expire-stale-orders: cancelled ${stale.length} abandoned order(s) older than ${minutes}m.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
