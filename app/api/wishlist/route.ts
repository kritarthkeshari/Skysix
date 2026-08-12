import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Wishlist } from "@/lib/server/models/Wishlist";
import { requireUser } from "@/lib/server/auth";
import { jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";

const slugSchema = z.object({ slug: z.string().min(1) });

export const GET = withApiHandler(async () => {
  const user = await requireUser();
  await connectDB();
  const wishlist = await Wishlist.findOne({ user: user._id });
  return jsonOk({ productSlugs: wishlist?.productSlugs ?? [] });
});

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const { slug } = await parseBody(request, slugSchema);
  await connectDB();
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: user._id },
    { $addToSet: { productSlugs: slug } },
    { new: true, upsert: true }
  );
  return jsonOk({ productSlugs: wishlist.productSlugs });
});

export const DELETE = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  await connectDB();
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: user._id },
    { $pull: { productSlugs: slug } },
    { new: true, upsert: true }
  );
  return jsonOk({ productSlugs: wishlist.productSlugs });
});
