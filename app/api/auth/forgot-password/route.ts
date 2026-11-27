import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { generateOtp, hashPassword } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sendEmail } from "@/lib/server/email";
import { forgotPasswordSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

const RESET_CODE_TTL_MS = 10 * 60 * 1000;

// The reset code is DELIVERED BY EMAIL (sendEmail logs to the console when SMTP isn't configured,
// so local dev still works). It is NEVER returned in the HTTP response in production — returning it
// would let anyone reset any account's password. Outside production it's echoed back purely so the
// local dev UI can show it without a mail server; this is gated on NODE_ENV and off in prod.
export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "forgot-password", 5, 60_000);
  const { email } = await parseBody(request, forgotPasswordSchema);
  await connectDB();

  const user = await User.findOne({ email: email.toLowerCase() });
  // Don't reveal whether the email exists: always respond with the exact same shape.
  if (!user) return jsonOk({ ok: true });

  const code = generateOtp();
  user.resetCodeHash = await hashPassword(code);
  user.resetCodeExpires = new Date(Date.now() + RESET_CODE_TTL_MS);
  await user.save();

  await sendEmail(
    user.email,
    "Your Skyxis password reset code",
    `Your Skyxis password reset code is ${code}. It expires in 10 minutes.\n\nIf you didn't request this, you can safely ignore this email.`
  );

  const devCode = process.env.NODE_ENV !== "production" ? code : undefined;
  return jsonOk(devCode ? { ok: true, devCode } : { ok: true });
});
