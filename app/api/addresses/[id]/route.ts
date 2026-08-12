import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { addressSchema } from "@/lib/server/schemas";

type Params = Promise<{ id: string }>;

export const PUT = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { id } = await params;
  const data = await parseBody(request, addressSchema.partial());

  const address = user.addresses.id(id);
  if (!address) throw new ApiError(404, "Address not found.");

  if (data.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  Object.assign(address, data);
  await user.save();

  return jsonOk({ addresses: user.addresses });
});

export const DELETE = withApiHandler(async (request: Request, { params }: { params: Params }) => {
  const user = await requireUser();
  const { id } = await params;

  const address = user.addresses.id(id);
  if (!address) throw new ApiError(404, "Address not found.");
  user.addresses.pull(id);
  await user.save();

  return jsonOk({ addresses: user.addresses });
});
