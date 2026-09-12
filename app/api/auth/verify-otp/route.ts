import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { comparePassword, setSessionCookie, toPublicUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { verifyOtpSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "verify-otp", 10, 60_000);
  const { email, otp } = await parseBody(request, verifyOtpSchema);
  await connectDB();

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !user.otpHash || !user.otpExpires || user.otpExpires < new Date()) {
    throw new ApiError(400, "Invalid or expired OTP.");
  }
  if (!(await comparePassword(otp, user.otpHash))) {
    throw new ApiError(400, "Invalid or expired OTP.");
  }

  user.emailVerified = true;
  user.otpHash = undefined;
  user.otpExpires = undefined;
  await user.save();

  await setSessionCookie(user._id.toString(), user.role as "customer" | "admin");
  return jsonOk({ user: toPublicUser(user) });
});
