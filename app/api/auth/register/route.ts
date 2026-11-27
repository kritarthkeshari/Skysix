import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { generateOtp, hashPassword } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { sendEmail } from "@/lib/server/email";
import { registerSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

const OTP_TTL_MS = 10 * 60 * 1000;

// The verification OTP is DELIVERED BY EMAIL (sendEmail logs to the console when SMTP isn't
// configured, so local dev still works). It is NEVER returned in the HTTP response in production —
// returning it would defeat email verification. Outside production it's echoed back (devOtp) purely
// so the local dev UI can show it without a mail server; this is gated on NODE_ENV and off in prod.
// Login is deferred to POST /api/auth/verify-otp, which sets the session cookie once the OTP checks out.
export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "register", 5, 60_000);
  const data = await parseBody(request, registerSchema);
  await connectDB();

  const otp = generateOtp();
  const otpHash = await hashPassword(otp);
  const otpExpires = new Date(Date.now() + OTP_TTL_MS);

  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing?.emailVerified) throw new ApiError(409, "An account with that email already exists.");

  if (existing) {
    // Unverified account from an abandoned signup: treat this submission as a resend + update.
    existing.name = data.name;
    existing.phone = data.phone;
    existing.passwordHash = await hashPassword(data.password);
    existing.otpHash = otpHash;
    existing.otpExpires = otpExpires;
    await existing.save();
  } else {
    await User.create({
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone,
      passwordHash: await hashPassword(data.password),
      role: "customer",
      emailVerified: false,
      otpHash,
      otpExpires,
    });
  }

  await sendEmail(
    data.email.toLowerCase(),
    "Verify your Skyxis account",
    `Your Skyxis verification code is ${otp}. It expires in 10 minutes.\n\nIf you didn't try to sign up, you can ignore this email.`
  );

  const devOtp = process.env.NODE_ENV !== "production" ? otp : undefined;
  return jsonOk(devOtp ? { ok: true, devOtp } : { ok: true }, existing ? 200 : 201);
});
