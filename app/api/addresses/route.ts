import { connectDB } from "@/lib/server/db";
import { requireUser } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { addressSchema } from "@/lib/server/schemas";

export const GET = withApiHandler(async () => {
  const user = await requireUser();
  return jsonOk({ addresses: user.addresses });
});

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const data = await parseBody(request, addressSchema);
  await connectDB();

  if (data.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  if (user.addresses.length === 0) data.isDefault = true;

  user.addresses.push(data);
  await user.save();

  return jsonOk({ addresses: user.addresses }, 201);
});
