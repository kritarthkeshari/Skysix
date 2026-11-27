import type { OrderStatus } from "@/lib/orders";
import type { ShipmentStatus } from "@/lib/server/shipping/types";

/**
 * Normalizes a carrier's free-text status into our {@link ShipmentStatus}. Matching is keyword-based
 * and case-insensitive so minor wording changes from the carrier don't break it; anything unknown
 * stays `in_transit` (a safe, non-terminal default) rather than being dropped.
 */
export function normalizeCarrierStatus(raw: string): ShipmentStatus {
  const s = raw.toLowerCase();
  if (s.includes("delivered") && !s.includes("rto")) return "delivered";
  if (s.includes("rto")) return "rto";
  if (s.includes("cancel")) return "cancelled";
  if (s.includes("out for delivery") || s.includes("ofd")) return "out_for_delivery";
  if (s.includes("in transit") || s.includes("shipped") || s.includes("picked up") || s.includes("in-transit"))
    return "in_transit";
  if (s.includes("pickup")) return "pickup_scheduled";
  if (s.includes("awb")) return "awb_assigned";
  if (s.includes("new") || s.includes("order placed") || s.includes("created")) return "created";
  if (s.includes("fail") || s.includes("undelivered") || s.includes("lost")) return "failed";
  return "in_transit";
}

/**
 * The order status a shipment status should advance the order to, or `null` when it shouldn't move
 * the order automatically (terminal/exception states an admin handles: cancelled, rto, failed).
 * Only ever moves an order forward — see shouldAdvanceOrder.
 */
export function orderStatusForShipment(status: ShipmentStatus): OrderStatus | null {
  switch (status) {
    case "created":
    case "awb_assigned":
    case "pickup_scheduled":
      return "packed";
    case "in_transit":
      return "shipped";
    case "out_for_delivery":
      return "out_for_delivery";
    case "delivered":
      return "delivered";
    default:
      return null;
  }
}

// Forward-only order flow used to prevent a late/out-of-order tracking event from moving an order
// backwards (e.g. an "in transit" ping arriving after "out for delivery").
const ORDER_PROGRESSION: OrderStatus[] = [
  "placed",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

export function shouldAdvanceOrder(current: OrderStatus, next: OrderStatus): boolean {
  const ci = ORDER_PROGRESSION.indexOf(current);
  const ni = ORDER_PROGRESSION.indexOf(next);
  if (ci === -1 || ni === -1) return false; // cancelled/returned orders are never auto-advanced
  return ni > ci;
}
