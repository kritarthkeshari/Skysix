import { connectDB } from "@/lib/server/db";
import { User } from "@/lib/server/models/User";
import { comparePassword, setSessionCookie, toPublicUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { loginSchema } from "@/lib/server/schemas";
import { rateLimit } from "@/lib/server/rate-limit";

export const POST = withApiHandler(async (request: Request) => {
  rateLimit(request, "login", 10, 60_000);
  const data = await parseBody(request, loginSchema);
  await connectDB();

  const user = await User.findOne({ email: data.email.toLowerCase() });
  if (!user || !(await comparePassword(data.password, user.passwordHash))) {
    throw new ApiError(401, "Incorrect email or password.");
  }
  if (user.status === "disabled") throw new ApiError(403, "This account has been disabled.");

  await setSessionCookie(user._id.toString(), user.role as "customer" | "admin");
  return jsonOk({ user: toPublicUser(user) });
});
