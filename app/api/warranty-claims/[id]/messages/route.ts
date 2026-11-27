import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { WarrantyClaim } from "@/lib/server/models/WarrantyClaim";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeWarrantyClaim } from "@/lib/server/serialize";
import { isClaimOpen, type WarrantyClaimStatus } from "@/lib/warranty";
import { notifyClaimReplyToStore } from "@/lib/server/warranty-notify";

type Params = Promise<{ id: string }>;

const messageSchema = z.object({
  body: z.string().trim().min(1, "Message can't be empty.").max(2000),
});

/** Customer posts a reply on their own claim's conversation thread. */
export const POST = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { id } = await params;
  const { body } = await parseBody(request, messageSchema);
  await connectDB();

  const claim = await WarrantyClaim.findById(id);
  if (!claim) throw new ApiError(404, "Claim not found.");
  if (claim.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this claim.");
  if (!isClaimOpen({ status: claim.status as WarrantyClaimStatus })) {
    throw new ApiError(400, "This claim is closed. Start a new claim if you still need help.");
  }

  claim.messages.push({ sender: "customer", body, at: new Date() });
  await claim.save();

  await notifyClaimReplyToStore(claim, { name: user.name, email: user.email }, body);

  return jsonOk({ claim: serializeWarrantyClaim(claim, { name: user.name, email: user.email }) });
});
