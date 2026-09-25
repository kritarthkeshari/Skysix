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
  paymentMethod: "razorpay" | "cod";
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  statusHistory: { status: string; at: string }[];
  placedAt: string;
  postDeliveryRequestType?: "return" | "replacement";
  postDeliveryRequestStatus: "none" | "requested" | "approved" | "rejected";
  postDeliveryRequestReason?: string;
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
