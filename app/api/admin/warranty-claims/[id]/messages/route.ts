import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { WarrantyClaim } from "@/lib/server/models/WarrantyClaim";
import { User } from "@/lib/server/models/User";
import { requireAdmin } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeWarrantyClaim } from "@/lib/server/serialize";
import { isClaimOpen, type WarrantyClaimStatus } from "@/lib/warranty";
import { notifyClaimReplyToCustomer } from "@/lib/server/warranty-notify";

type Params = Promise<{ id: string }>;

const messageSchema = z.object({
  body: z.string().trim().min(1, "Message can't be empty.").max(2000),
});

/** Admin posts a reply on a claim's conversation thread (no status change). Emails the customer. */
export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  await requireAdmin();
  const { id } = await params;
  const { body } = await parseBody(request, messageSchema);
  await connectDB();

  const claim = await WarrantyClaim.findById(id);
  if (!claim) throw new ApiError(404, "Claim not found.");
  if (!isClaimOpen({ status: claim.status as WarrantyClaimStatus })) {
    throw new ApiError(400, "This claim is closed.");
  }

  claim.messages.push({ sender: "admin", body, at: new Date() });
  await claim.save();

  const user = await User.findById(claim.user).select("name email");
  await notifyClaimReplyToCustomer(claim, user?.email, body);

  return jsonOk({
    claim: serializeWarrantyClaim(claim, user ? { name: user.name, email: user.email } : undefined),
  });
});
