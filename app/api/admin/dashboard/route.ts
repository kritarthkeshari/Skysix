import { requireAdmin } from "@/lib/server/auth";
import { jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { getDashboardStats } from "@/lib/server/dashboard-stats";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  return jsonOk(await getDashboardStats());
});
