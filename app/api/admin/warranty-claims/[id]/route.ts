import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { WarrantyClaim } from "@/lib/server/models/WarrantyClaim";
import { Order } from "@/lib/server/models/Order";
import { User } from "@/lib/server/models/User";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeWarrantyClaim } from "@/lib/server/serialize";
import {
  CLAIM_STATUS_LABELS,
  CLAIM_TRANSITIONS,
  WARRANTY_CLAIM_STATUSES,
  WARRANTY_RESOLUTIONS,
  type WarrantyClaimStatus,
} from "@/lib/warranty";
import { notifyClaimStatus } from "@/lib/server/warranty-notify";

type Params = Promise<{ id: string }>;

const updateSchema = z.object({
  status: z.enum(WARRANTY_CLAIM_STATUSES),
  resolution: z.enum(WARRANTY_RESOLUTIONS).optional(),
  refundAmount: z.number().min(0).optional(),
  // Shown to the customer on their claim timeline.
  note: z.string().trim().max(1000).optional(),
});

export const PATCH = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const { status, resolution, refundAmount, note } = await parseBody(request, updateSchema);
  await connectDB();

  const claim = await WarrantyClaim.findById(id);
  if (!claim) throw new ApiError(404, "Claim not found.");

  const current = claim.status as WarrantyClaimStatus;
  if (!CLAIM_TRANSITIONS[current].includes(status)) {
    throw new ApiError(
      400,
      `Can't move a claim from ${CLAIM_STATUS_LABELS[current]} to ${CLAIM_STATUS_LABELS[status]}.`
    );
  }

  if (status === "approved") {
    if (!resolution) throw new ApiError(400, "Choose a resolution (repair, replacement or refund) to approve.");
    claim.resolution = resolution;
  }
  if (status === "rejected" && !note) throw new ApiError(400, "Give the customer a reason for rejecting.");

  if (status === "resolved" && claim.resolution === "refund") {
    if (refundAmount === undefined) throw new ApiError(400, "Enter the refunded amount.");
    const order = await Order.findById(claim.order).select("items");
    const itemSubtotal = order?.items[claim.itemIndex]?.subtotal ?? 0;
    if (refundAmount > itemSubtotal) {
      throw new ApiError(400, `Refund can't exceed the item's paid amount (₹${itemSubtotal}).`);
    }
    // ponytail: refund is recorded only — the money moves outside the app (no gateway call here).
    claim.refundAmount = refundAmount;
  }

  claim.status = status;
  if (note) claim.adminNote = note;
  claim.history.push({ status, note, at: new Date() });
  await claim.save();

  const user = await User.findById(claim.user).select("name email");
  // Email the customer about the status change (no-op/logged if SMTP isn't configured).
  await notifyClaimStatus(claim, user?.email);
  return jsonOk({ claim: serializeWarrantyClaim(claim, user ? { name: user.name, email: user.email } : undefined) });
});
