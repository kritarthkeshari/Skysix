import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { comparePassword, hashPassword } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { resetPasswordSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "reset-password", 10, 60_000);
  const { email, code, newPassword } = await parseBody(request, resetPasswordSchema);
  await connectDB();

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !user.resetCodeHash || !user.resetCodeExpires || user.resetCodeExpires < new Date()) {
    throw new ApiError(400, "Invalid or expired reset code.");
  }
  if (!(await comparePassword(code, user.resetCodeHash))) {
    throw new ApiError(400, "Invalid or expired reset code.");
  }

  user.passwordHash = await hashPassword(newPassword);
  user.resetCodeHash = undefined;
  user.resetCodeExpires = undefined;
  await user.save();

  return jsonOk({ ok: true });
});
