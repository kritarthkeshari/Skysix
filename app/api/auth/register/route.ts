import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { generateOtp, hashPassword } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { registerSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

const OTP_TTL_MS = 10 * 60 * 1000;

// ponytail: dev-mode OTP — no email/SMS provider is configured (no SMTP/Resend/Twilio keys), so the
// OTP is generated here and returned directly in the response (devOtp) instead of being sent anywhere.
// Login is deferred to POST /api/auth/verify-otp, which sets the session cookie once the OTP checks out.
// Before shipping to real users: wire real email/SMS delivery here and stop returning devOtp.
export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "register", 5, 60_000);
  const data = await parseBody(request, registerSchema);
  await connectDB();

  const otp = generateOtp();
  const otpHash = await hashPassword(otp);
  const otpExpires = new Date(Date.now() + OTP_TTL_MS);

  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    if (existing.emailVerified) throw new ApiError(409, "An account with that email already exists.");
    // Unverified account from an abandoned signup: treat this submission as a resend + update.
    existing.name = data.name;
    existing.phone = data.phone;
    existing.passwordHash = await hashPassword(data.password);
    existing.otpHash = otpHash;
    existing.otpExpires = otpExpires;
    await existing.save();
    return jsonOk({ ok: true, devOtp: otp });
  }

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

  return jsonOk({ ok: true, devOtp: otp }, 201);
});
