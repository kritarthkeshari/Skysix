import { apiFetch } from "@/lib/api/client";

export interface OrderItem {
  productSlug: string;
  name: string;
  image?: string;
  price: number;
  quantity: number;
  selectedVariants: Record<string, string>;
  subtotal: number;
  warrantyMonths?: number;
}

export interface OrderAddress {
  name: string;
  mobile: string;
  house: string;
  street: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

export type PaymentStatus = "pending" | "successful" | "failed" | "refunded" | "partially_refunded";

export type RefundStatus = "none" | "pending" | "processed" | "failed";

export type ShipmentStatus =
  | "created"
  | "awb_assigned"
  | "pickup_scheduled"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "rto"
  | "cancelled"
  | "failed";

export interface Shipment {
  provider: string;
  shipmentId: string;
  awb?: string;
  courierName?: string;
  labelUrl?: string;
  trackingUrl?: string;
  status: ShipmentStatus;
  trackingHistory: { status: string; rawStatus?: string; location?: string; at: string }[];
  lastSyncedAt?: string;
  error?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  email: string;
  items: OrderItem[];
  address: OrderAddress;
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: "cashfree" | "cod";
  paymentStatus: PaymentStatus;
  cashfreeOrderId?: string;
  cfOrderId?: string;
  cfPaymentId?: string;
  amountPaid?: number;
  refundStatus?: RefundStatus;
  refundId?: string;
  refundAmount?: number;
  refundedAt?: string;
  refundError?: string;
  shipment?: Shipment;
  status: OrderStatus;
  statusHistory: { status: string; at: string }[];
  estimatedDeliveryAt?: string;
  placedAt: string;
  postDeliveryRequestType?: "return" | "replacement";
  postDeliveryRequestStatus: "none" | "requested" | "approved" | "rejected";
  postDeliveryRequestReason?: string;
}

/** Statuses at/after the point the parcel leaves us (handed to the courier). */
const DISPATCHED_STATUSES: OrderStatus[] = ["shipped", "out_for_delivery", "delivered", "returned"];

/**
 * Whether an order has been dispatched. Before this point refunds are automated (a cancellation
 * refunds on its own); after it, refunds are the admin's to issue manually with full control.
 */
export function isDispatched(order: Pick<Order, "status">): boolean {
  return DISPATCHED_STATUSES.includes(order.status);
}

export async function getMyOrders(): Promise<Order[]> {
  const data = await apiFetch<{ orders: Order[] }>("/api/orders");
  return data.orders;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  try {
    const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}`);
    return data.order;
  } catch {
    return null;
  }
}

export async function cancelOrder(orderNumber: string): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/cancel`, {
    method: "POST",
  });
  return data.order;
}

export async function requestReturnOrReplacement(
  orderNumber: string,
  type: "return" | "replacement",
  reason: string
): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/return-replacement`, {
    method: "POST",
    body: JSON.stringify({ type, reason }),
  });
  return data.order;
}

/** Admin: issue a refund (full when amount omitted, otherwise partial) on a paid order. */
export async function refundOrder(orderNumber: string, amount?: number): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/refund`, {
    method: "POST",
    body: JSON.stringify(amount != null ? { amount } : {}),
  });
  return data.order;
}

/** Admin: create a carrier shipment (AWB + label) for an order. */
export async function createShipment(orderNumber: string): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/shipment`, {
    method: "POST",
  });
  return data.order;
}

/** Admin: re-pull tracking from the carrier for an order's shipment. */
export async function syncShipmentTracking(orderNumber: string): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/shipment`, {
    method: "PATCH",
  });
  return data.order;
}

/** Admin: cancel the carrier shipment (without cancelling the order). */
export async function cancelShipment(orderNumber: string): Promise<Order> {
  const data = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(orderNumber)}/shipment`, {
    method: "DELETE",
  });
  return data.order;
}

/** Streams a real PDF (Content-Disposition: attachment) — clicking this downloads, it never navigates the page. */
export function invoiceUrl(orderNumber: string): string {
  return `/api/orders/${encodeURIComponent(orderNumber)}/invoice`;
}

/** The forward-progress order flow shown to customers; cancelled/returned are shown separately. */
export const ORDER_STAGE_FLOW: { key: OrderStatus; label: string }[] = [
  { key: "placed", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  created: "Shipment created",
  awb_assigned: "Label generated",
  pickup_scheduled: "Pickup scheduled",
  in_transit: "In transit",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  rto: "Returning to origin",
  cancelled: "Cancelled",
  failed: "Delivery failed",
};

export interface OrderStage {
  label: string;
  at: string | null;
  completed: boolean;
}

export function getOrderStages(order: Order): OrderStage[] {
  const reachedIndex = ORDER_STAGE_FLOW.findIndex((s) => s.key === order.status);
  const historyByStatus = new Map(order.statusHistory.map((h) => [h.status, h.at]));

  return ORDER_STAGE_FLOW.map((stage, i) => ({
    label: stage.label,
    at: historyByStatus.get(stage.key) ?? null,
    completed: reachedIndex === -1 ? false : i <= reachedIndex,
  }));
}
