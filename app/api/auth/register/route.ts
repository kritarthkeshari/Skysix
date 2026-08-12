import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { hashPassword, setSessionCookie, toPublicUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { registerSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "register", 5, 60_000);
  const data = await parseBody(request, registerSchema);
  await connectDB();

  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) throw new ApiError(409, "An account with that email already exists.");

  const user = await User.create({
    name: data.name,
    email: data.email.toLowerCase(),
    phone: data.phone,
    passwordHash: await hashPassword(data.password),
    role: "customer",
  });

  await setSessionCookie(user._id.toString(), "customer");
  return jsonOk({ user: toPublicUser(user) }, 201);
});
