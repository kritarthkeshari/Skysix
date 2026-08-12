import { getCurrentUser, toPublicUser } from "@/lib/server/auth";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";

export const GET = withApiHandler(async () => {
  const user = await getCurrentUser();
  return jsonOk({ user: user ? toPublicUser(user) : null });
});
