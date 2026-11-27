import { OrderDoc } from "@/lib/server/models/Order";
import { Product } from "@/lib/server/models/Product";
import { getShippingProvider, shippingConfig } from "@/lib/server/shipping";
import { DEFAULT_DIMENSIONS_CM, parseDimensionsCm, parseWeightKg } from "@/lib/server/shipping/package";
import { orderStatusForShipment, shouldAdvanceOrder } from "@/lib/server/shipping/status-map";
import type { ShipmentStatus } from "@/lib/server/shipping/types";

/** Builds the parcel (total weight + dimensions) from the order's products, with sane fallbacks. */
async function buildParcel(order: OrderDoc) {
  const cfg = shippingConfig();
  let weightKg = 0;
  let dimensionsCm = DEFAULT_DIMENSIONS_CM;
  let dimsFound = false;

  for (const item of order.items) {
    const product = await Product.findOne({ slug: item.productSlug });
    weightKg += (parseWeightKg(product?.weight) ?? cfg.defaultWeightKg) * item.quantity;
    if (!dimsFound) {
      const d = parseDimensionsCm(product?.dimensions);
      if (d) {
        dimensionsCm = d;
        dimsFound = true;
      }
    }
  }
  // Carriers reject zero/absurdly-low weights; floor at 100g.
  return { weightKg: Math.max(0.1, Math.round(weightKg * 1000) / 1000), dimensionsCm };
}

/**
 * Creates a carrier shipment for an order and records it on the doc (caller saves). Throws if a
 * shipment already exists or the carrier call fails, so the route can surface the real reason.
 * Advances the order's status (e.g. to "packed") to reflect the hand-off.
 */
export async function createOrderShipment(order: OrderDoc): Promise<void> {
  if (order.shipment?.shipmentId) throw new Error("A shipment already exists for this order.");

  const parcel = await buildParcel(order);
  const created = await getShippingProvider().createShipment({
    orderNumber: order.orderNumber,
    placedAt: (order.createdAt as unknown as Date) ?? new Date(),
    to: {
      name: order.address.name,
      phone: order.address.mobile,
      address: `${order.address.house}, ${order.address.street}`,
      city: order.address.city,
      state: order.address.state,
      country: order.address.country,
      pinCode: order.address.pinCode,
    },
    items: order.items.map((i) => ({ name: i.name, sku: i.productSlug, quantity: i.quantity, price: i.price })),
    paymentMethod: order.paymentMethod,
    codAmount: order.paymentMethod === "cod" ? order.total : 0,
    subtotal: order.subtotal,
    weightKg: parcel.weightKg,
    dimensionsCm: parcel.dimensionsCm,
  });

  order.shipment = {
    provider: created.provider,
    shipmentId: created.shipmentId,
    carrierOrderId: created.carrierOrderId,
    awb: created.awb,
    courierName: created.courierName,
    labelUrl: created.labelUrl,
    trackingUrl: created.trackingUrl,
    status: created.status,
    trackingHistory: [{ status: created.status, rawStatus: "Shipment created", at: new Date() }],
    lastSyncedAt: new Date(),
  } as unknown as OrderDoc["shipment"];

  const target = orderStatusForShipment(created.status);
  if (target && shouldAdvanceOrder(order.status, target)) {
    order.status = target;
    order.statusHistory.push({ status: target, at: new Date() });
  }
}

/**
 * Applies a carrier tracking update to the order's shipment and (forward-only) advances the order
 * status to match. Caller saves. Returns true when the shipment status actually changed.
 */
export function applyTrackingUpdate(
  order: OrderDoc,
  status: ShipmentStatus,
  rawStatus: string,
  location?: string
): boolean {
  if (!order.shipment) return false;

  const changed = order.shipment.status !== status;
  order.shipment.status = status;
  order.shipment.lastSyncedAt = new Date();
  order.shipment.trackingHistory.push({ status, rawStatus, location, at: new Date() });

  const target = orderStatusForShipment(status);
  if (target && shouldAdvanceOrder(order.status, target)) {
    order.status = target;
    order.statusHistory.push({ status: target, at: new Date() });
  }
  return changed;
}
