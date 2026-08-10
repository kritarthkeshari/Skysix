import { CartItem } from "@/types/cart";

const STORAGE_KEY = "skyxis-orders-v1";

export interface Order {
  orderId: string;
  email: string;
  items: CartItem[];
  total: number;
  placedAt: string;
}

export interface OrderStage {
  label: string;
  at: string;
  completed: boolean;
}

/** Hours after placement each tracking stage is reached, in a demo shipping timeline. */
const STAGE_OFFSETS_HOURS: { label: string; hours: number }[] = [
  { label: "Order Placed", hours: 0 },
  { label: "Processing", hours: 2 },
  { label: "Shipped", hours: 24 },
  { label: "Out for Delivery", hours: 72 },
  { label: "Delivered", hours: 120 },
];

export function saveOrder(order: Order): void {
  try {
    const all = getAllOrders();
    all.unshift(order);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 50)));
  } catch {
    // storage unavailable: order confirmation still succeeded, tracking just won't persist
  }
}

export function getAllOrders(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getOrder(orderId: string): Order | undefined {
  return getAllOrders().find((o) => o.orderId.toLowerCase() === orderId.trim().toLowerCase());
}

export function getOrderStages(order: Order, now: number): OrderStage[] {
  const placedAt = new Date(order.placedAt).getTime();
  return STAGE_OFFSETS_HOURS.map(({ label, hours }) => {
    const at = new Date(placedAt + hours * 60 * 60 * 1000).toISOString();
    return { label, at, completed: now >= placedAt + hours * 60 * 60 * 1000 };
  });
}
