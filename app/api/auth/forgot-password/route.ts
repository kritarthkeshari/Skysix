import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { generateOtp, hashPassword } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { forgotPasswordSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

const RESET_CODE_TTL_MS = 10 * 60 * 1000;

// ponytail: dev-mode reset code — no email provider is configured (no SMTP/Resend keys), so the
// code is returned directly in the response (devCode) instead of being emailed. Before shipping
// to real users: wire real email delivery here and stop returning devCode.
export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "forgot-password", 5, 60_000);
  const { email } = await parseBody(request, forgotPasswordSchema);
  await connectDB();

  const user = await User.findOne({ email: email.toLowerCase() });
  // Don't reveal whether the email exists: always respond with the same success shape.
  // devCode is only included when a user was actually found.
  if (!user) return jsonOk({ ok: true });

  const code = generateOtp();
  user.resetCodeHash = await hashPassword(code);
  user.resetCodeExpires = new Date(Date.now() + RESET_CODE_TTL_MS);
  await user.save();

  return jsonOk({ ok: true, devCode: code });
});
