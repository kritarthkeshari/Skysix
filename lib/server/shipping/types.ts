/**
 * Carrier-agnostic shipping contract. The storefront talks only to this interface; a concrete
 * provider (Shiprocket today — see ./shiprocket.ts) sits behind it, so swapping or adding a carrier
 * is one adapter file, not a rewrite. ./index.ts picks the implementation at runtime.
 */

/** A normalized shipment lifecycle, independent of any carrier's own status vocabulary. */
export type ShipmentStatus =
  | "created" // shipment registered with the carrier, no AWB yet
  | "awb_assigned" // tracking number assigned, awaiting pickup
  | "pickup_scheduled"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "rto" // return to origin
  | "cancelled"
  | "failed";

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  "created",
  "awb_assigned",
  "pickup_scheduled",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "rto",
  "cancelled",
  "failed",
];

export interface ShipAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
}

export interface ShipmentItemInput {
  name: string;
  sku: string;
  quantity: number;
  price: number;
}

export interface CreateShipmentInput {
  orderNumber: string;
  placedAt: Date;
  to: ShipAddress;
  items: ShipmentItemInput[];
  /** "cod" tells the carrier to collect `codAmount` on delivery; prepaid passes codAmount 0. */
  paymentMethod: "cashfree" | "cod";
  codAmount: number;
  subtotal: number;
  weightKg: number;
  dimensionsCm: { length: number; breadth: number; height: number };
}

export interface CreatedShipment {
  provider: string;
  shipmentId: string;
  /** The carrier's own order id, where it differs from the shipment id (Shiprocket needs it to cancel). */
  carrierOrderId?: string;
  awb?: string;
  courierName?: string;
  labelUrl?: string;
  trackingUrl?: string;
  status: ShipmentStatus;
}

/** What a stored shipment can be cancelled by — carriers key cancellation off different ids. */
export interface ShipmentRef {
  shipmentId: string;
  carrierOrderId?: string;
  awb?: string;
}

export interface ServiceabilityResult {
  serviceable: boolean;
  /** Fastest estimated delivery in days across available couriers, when known. */
  estimatedDays?: number;
  courierCount?: number;
}

export interface RateQuote {
  available: boolean;
  /** Freight charge in the store's base currency (rupees). */
  amount: number;
  courierName?: string;
  estimatedDays?: number;
}

export interface TrackingUpdate {
  awb: string;
  status: ShipmentStatus;
  /** The carrier's own status text, kept for audit/debugging. */
  rawStatus: string;
  /** City/hub the carrier reported this event from, when the carrier provides it. */
  location?: string;
  at: Date;
}

export interface ShippingProvider {
  readonly name: string;
  checkServiceability(
    originPin: string,
    destPin: string,
    weightKg: number,
    cod: boolean
  ): Promise<ServiceabilityResult>;
  getRate(originPin: string, destPin: string, weightKg: number, cod: boolean, subtotal: number): Promise<RateQuote>;
  createShipment(input: CreateShipmentInput): Promise<CreatedShipment>;
  cancelShipment(ref: ShipmentRef): Promise<void>;
  track(awb: string): Promise<TrackingUpdate | null>;
}
