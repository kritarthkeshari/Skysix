import { clearSessionCookie } from "@/lib/server/auth";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";

export const POST = withApiHandler(async () => {
  await clearSessionCookie();
  return jsonOk({ ok: true });
});
