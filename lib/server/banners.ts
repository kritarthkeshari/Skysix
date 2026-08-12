import { connectDB } from "@/lib/server/db";
import { Banner } from "@/lib/server/models/Banner";
import { serializeBanner } from "@/lib/server/serialize";

export async function getActiveBanners() {
  await connectDB();
  const now = new Date();
  const docs = await Banner.find({
    status: "active",
    $and: [
      { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] },
    ],
  }).sort({ createdAt: -1 });
  return docs.map(serializeBanner);
}
