import { apiFetch } from "@/lib/api/client";

// Shared by server (eligibility check on claim submit, admin transitions) and client (showing
// the "Claim Warranty" button and claim timelines), so it must stay free of server-only imports.

export const WARRANTY_CLAIM_STATUSES = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "pickup_scheduled",
  "received",
  "resolved",
  "closed",
] as const;
export type WarrantyClaimStatus = (typeof WARRANTY_CLAIM_STATUSES)[number];

export const WARRANTY_RESOLUTIONS = ["repair", "replacement", "refund"] as const;
export type WarrantyResolution = (typeof WARRANTY_RESOLUTIONS)[number];

/** A claim is "open" until it's rejected or closed; only one open claim per order item at a time. */
export const CLOSED_CLAIM_STATUSES: WarrantyClaimStatus[] = ["rejected", "closed"];

/** Which statuses an admin may move a claim to from its current one. */
export const CLAIM_TRANSITIONS: Record<WarrantyClaimStatus, WarrantyClaimStatus[]> = {
  submitted: ["under_review", "approved", "rejected"],
  under_review: ["approved", "rejected"],
  approved: ["pickup_scheduled", "received"],
  pickup_scheduled: ["received"],
  received: ["resolved"],
  resolved: ["closed"],
  rejected: [],
  closed: [],
};

export const CLAIM_STATUS_LABELS: Record<WarrantyClaimStatus, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  approved: "Approved",
  rejected: "Rejected",
  pickup_scheduled: "Pickup Scheduled",
  received: "Product Received",
  resolved: "Resolved",
  closed: "Closed",
};

export const RESOLUTION_LABELS: Record<WarrantyResolution, string> = {
  repair: "Repair",
  replacement: "Replacement",
  refund: "Refund",
};

export const CLAIM_STATUS_COLORS: Record<WarrantyClaimStatus, string> = {
  submitted: "text-amber-600 bg-amber-50",
  under_review: "text-amber-600 bg-amber-50",
  approved: "text-[#1b5cb8] bg-blue-50",
  pickup_scheduled: "text-[#1b5cb8] bg-blue-50",
  received: "text-[#1b5cb8] bg-blue-50",
  resolved: "text-[#10b981] bg-green-50",
  closed: "text-gray-500 bg-gray-100",
  rejected: "text-red-500 bg-red-50",
};

/** Adds calendar months, clamping to the last day of the target month (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + months);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

/**
 * When warranty on a delivered item runs out, or null if the item has no warranty or the order
 * was never delivered. Coverage starts at delivery, not at order placement.
 */
export function getWarrantyExpiry(
  order: { status: string; statusHistory: { status: string; at: string | Date }[] },
  warrantyMonths: number | undefined
): Date | null {
  if (!warrantyMonths || warrantyMonths <= 0 || order.status !== "delivered") return null;
  const delivered = [...order.statusHistory].reverse().find((h) => h.status === "delivered");
  if (!delivered) return null;
  return addMonths(new Date(delivered.at), warrantyMonths);
}

export interface WarrantyClaim {
  id: string;
  claimNumber: string;
  orderNumber: string;
  itemIndex: number;
  productSlug: string;
  productName: string;
  productImage?: string;
  selectedVariants: Record<string, string>;
  issue: string;
  images: string[];
  status: WarrantyClaimStatus;
  resolution?: WarrantyResolution;
  refundAmount?: number;
  adminNote?: string;
  warrantyExpiresAt: string;
  history: { status: WarrantyClaimStatus; note?: string; at: string }[];
  messages: ClaimMessage[];
  createdAt: string;
  customerName?: string;
  customerEmail?: string;
}

export interface ClaimMessage {
  sender: "customer" | "admin";
  body: string;
  at: string;
}

export function isClaimOpen(claim: Pick<WarrantyClaim, "status">): boolean {
  return !CLOSED_CLAIM_STATUSES.includes(claim.status);
}

export async function getMyWarrantyClaims(): Promise<WarrantyClaim[]> {
  const data = await apiFetch<{ claims: WarrantyClaim[] }>("/api/warranty-claims");
  return data.claims;
}

export async function submitWarrantyClaim(input: {
  orderNumber: string;
  itemIndex: number;
  issue: string;
  images: string[];
}): Promise<WarrantyClaim> {
  const data = await apiFetch<{ claim: WarrantyClaim }>("/api/warranty-claims", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.claim;
}

/** Post a reply on a claim's conversation thread. `mode` picks the customer vs admin endpoint. */
export async function postClaimMessage(
  claimId: string,
  body: string,
  mode: "customer" | "admin"
): Promise<WarrantyClaim> {
  const path =
    mode === "admin"
      ? `/api/admin/warranty-claims/${encodeURIComponent(claimId)}/messages`
      : `/api/warranty-claims/${encodeURIComponent(claimId)}/messages`;
  const data = await apiFetch<{ claim: WarrantyClaim }>(path, { method: "POST", body: JSON.stringify({ body }) });
  return data.claim;
}
