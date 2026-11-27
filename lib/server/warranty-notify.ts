import { sendEmail } from "@/lib/server/email";
import { getSettings } from "@/lib/server/models/Settings";
import type { WarrantyClaimDoc } from "@/lib/server/models/WarrantyClaim";
import { CLAIM_STATUS_LABELS, type WarrantyClaimStatus } from "@/lib/warranty";

function accountLink(): string {
  const base = process.env.SITE_URL;
  return base ? `${base.replace(/\/$/, "")}/account` : "/account";
}

/** Emails the customer when their claim's status changes (the main "respond to the ticket" signal). */
export async function notifyClaimStatus(claim: WarrantyClaimDoc, toEmail: string | undefined): Promise<void> {
  if (!toEmail) return;
  const label = CLAIM_STATUS_LABELS[claim.status as WarrantyClaimStatus] ?? claim.status;
  const lines = [
    `Your warranty claim ${claim.claimNumber} for "${claim.productName}" is now: ${label}.`,
    claim.adminNote ? `\nNote from support:\n${claim.adminNote}` : "",
    `\nView your claim: ${accountLink()}`,
  ].filter(Boolean);
  await sendEmail(toEmail, `Warranty claim ${claim.claimNumber} — ${label}`, lines.join("\n"));
}

/** Emails the customer when support posts a reply on the claim thread. */
export async function notifyClaimReplyToCustomer(
  claim: WarrantyClaimDoc,
  toEmail: string | undefined,
  body: string
): Promise<void> {
  if (!toEmail) return;
  await sendEmail(
    toEmail,
    `New reply on warranty claim ${claim.claimNumber}`,
    `Support replied to your warranty claim ${claim.claimNumber}:\n\n${body}\n\nView and reply: ${accountLink()}`
  );
}

/** Emails the store's support inbox when a customer posts a reply, so an admin knows to look. */
export async function notifyClaimReplyToStore(
  claim: WarrantyClaimDoc,
  customer: { name: string; email: string },
  body: string
): Promise<void> {
  const settings = await getSettings();
  const to = settings.contactEmail;
  if (!to) return;
  await sendEmail(
    to,
    `Customer reply on warranty claim ${claim.claimNumber}`,
    `${customer.name} (${customer.email}) replied on claim ${claim.claimNumber} for "${claim.productName}":\n\n${body}`
  );
}
