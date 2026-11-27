import { sendEmail } from "@/lib/server/email";
import type { OrderDoc } from "@/lib/server/models/Order";

/**
 * Customer-facing order notifications. One module so every path that moves an order — the Cashfree
 * verify/webhook (confirmed), the shipment create route (dispatched), the carrier webhook and the
 * tracking poll (in transit / out for delivery / delivered), cancellation, refunds and
 * return/replacement decisions — sends the same message for the same transition.
 *
 * All senders are safe to `await`: {@link sendEmail} never throws and no-ops (logging) when SMTP
 * isn't configured, so a notification can never fail the request that triggered it.
 */

/** Deep link to the customer's order page; absolute when SITE_URL is set, else a relative path. */
function orderLink(orderNumber: string): string {
  const base = process.env.SITE_URL;
  const path = `/orders/${encodeURIComponent(orderNumber)}`;
  return base ? `${base.replace(/\/$/, "")}${path}` : path;
}

function rupees(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

/** Courier / AWB / tracking-link lines appended to dispatch-stage emails when a shipment exists. */
function trackingLines(order: OrderDoc): string[] {
  const s = order.shipment;
  if (!s) return [];
  const lines: string[] = [];
  if (s.courierName) lines.push(`Courier: ${s.courierName}`);
  if (s.awb) lines.push(`Tracking number (AWB): ${s.awb}`);
  if (s.trackingUrl) lines.push(`Track with the courier: ${s.trackingUrl}`);
  return lines;
}

/** Human line describing where a refund stands, or "" when there's no refund on the order. */
function refundLine(order: OrderDoc): string {
  if (!order.refundStatus || order.refundStatus === "none") return "";
  const amount = rupees(order.refundAmount ?? order.total);
  const verb = order.refundStatus === "processed" ? "processed" : "initiated";
  return `A refund of ${amount} has been ${verb} and will reflect per your bank's timelines.`;
}

interface Mail {
  subject: string;
  body: string;
}

/**
 * The customer email for the order's CURRENT status, or null for statuses we don't email on
 * (placed/processing are internal). "packed" is the dispatch message (parcel handed to the courier,
 * carries the tracking number); "shipped" is the in-transit update.
 */
function buildStatusEmail(order: OrderDoc): Mail | null {
  const n = order.orderNumber;
  const link = orderLink(n);
  const track = trackingLines(order);

  switch (order.status) {
    case "confirmed":
      return {
        subject: `Order ${n} confirmed`,
        body: `Thanks! We've received your payment and your order ${n} is confirmed.\n\nWe'll email you as soon as it ships.\n\nView your order: ${link}`,
      };
    case "packed":
      return {
        subject: `Order ${n} has shipped`,
        body: [
          `Good news — your order ${n} has been packed and handed to the courier.`,
          ...track,
          ``,
          `Track your order: ${link}`,
        ].join("\n"),
      };
    case "shipped":
      return {
        subject: `Order ${n} is on its way`,
        body: [`Your order ${n} is now in transit.`, ...track, ``, `Track your order: ${link}`].join("\n"),
      };
    case "out_for_delivery":
      return {
        subject: `Order ${n} is out for delivery`,
        body: [
          `Your order ${n} is out for delivery and should arrive today.`,
          ...track,
          ``,
          `Track your order: ${link}`,
        ].join("\n"),
      };
    case "delivered":
      return {
        subject: `Order ${n} delivered`,
        body: `Your order ${n} has been delivered. We hope you love it!\n\nNeed help or want to raise a warranty claim? ${link}`,
      };
    case "cancelled":
      return {
        subject: `Order ${n} cancelled`,
        body: [`Your order ${n} has been cancelled.`, refundLine(order), ``, `View your order: ${link}`]
          .filter(Boolean)
          .join("\n"),
      };
    default:
      // placed / processing / returned — returned is handled by the return-decision email.
      return null;
  }
}

/**
 * Emails the customer about the order's current status, for the notable lifecycle transitions.
 * Call AFTER `order.save()` and only when the status actually changed — the forward-only status
 * flow guarantees each status is entered once, so this sends at most one email per transition.
 */
export async function notifyOrderStatusChange(order: OrderDoc): Promise<void> {
  const mail = buildStatusEmail(order);
  if (!mail) return;
  await sendEmail(order.email, mail.subject, mail.body);
}

/**
 * Emails the customer when a refund is issued on an order that is NOT being cancelled (cancellation
 * carries the refund line in its own status email) — e.g. an admin post-dispatch refund, or the
 * gateway webhook confirming a previously-pending refund.
 */
export async function notifyOrderRefund(order: OrderDoc): Promise<void> {
  if (!order.refundStatus || order.refundStatus === "none") return;
  const n = order.orderNumber;
  const amount = rupees(order.refundAmount ?? order.total);
  const processed = order.refundStatus === "processed";
  await sendEmail(
    order.email,
    `Refund ${processed ? "processed" : "initiated"} for order ${n}`,
    `A refund of ${amount} has been ${processed ? "processed" : "initiated"} for your order ${n}.${
      processed ? "" : " It will be confirmed once your bank settles it."
    }\n\nView your order: ${orderLink(n)}`
  );
}

/**
 * Emails the customer when an admin approves or rejects their return/replacement request. For an
 * approved return this also conveys the refund, so the "returned" status email is skipped.
 */
export async function notifyPostDeliveryDecision(order: OrderDoc): Promise<void> {
  const type = order.postDeliveryRequestType;
  const status = order.postDeliveryRequestStatus;
  if (!type || (status !== "approved" && status !== "rejected")) return;

  const n = order.orderNumber;
  const link = orderLink(n);
  let body: string;
  if (status === "approved") {
    body =
      type === "return"
        ? [`Your return request for order ${n} has been approved.`, refundLine(order)].filter(Boolean).join("\n")
        : `Your replacement request for order ${n} has been approved. We'll arrange the replacement and share tracking shortly.`;
  } else {
    body = `Your ${type} request for order ${n} couldn't be approved. Please reply to this email or contact support if you have any questions.`;
  }
  await sendEmail(
    order.email,
    `Your ${type} request for order ${n} — ${status}`,
    `${body}\n\nView your order: ${link}`
  );
}
