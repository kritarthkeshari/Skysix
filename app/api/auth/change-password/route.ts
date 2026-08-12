import { z } from "zod";
import { comparePassword, hashPassword, requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { rateLimit } from "@/lib/server/rate-limit";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "change-password", 10, 60_000);
  const user = await requireUser();
  const { currentPassword, newPassword } = await parseBody(request, changePasswordSchema);

  if (!(await comparePassword(currentPassword, user.passwordHash))) {
    throw new ApiError(401, "Current password is incorrect.");
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();

  return jsonOk({ ok: true });
});
