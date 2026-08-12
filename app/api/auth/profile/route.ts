import { z } from "zod";
import { requireUser, toPublicUser } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";

const profileSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().optional(),
  avatarUrl: z.string().optional(),
});

export const PATCH = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const data = await parseBody(request, profileSchema);
  if (data.name) user.name = data.name;
  if (data.phone !== undefined) user.phone = data.phone;
  if (data.avatarUrl !== undefined) user.avatarUrl = data.avatarUrl;
  await user.save();
  return jsonOk({ user: toPublicUser(user) });
});
