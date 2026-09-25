import { z } from "zod";
import { connectDB } from "@/lib/server/db";
import { Order } from "@/lib/server/models/Order";
import { Product } from "@/lib/server/models/Product";
import { WarrantyClaim } from "@/lib/server/models/WarrantyClaim";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, parseBody, withApiHandler } from "@/lib/server/api-helpers";
import { serializeWarrantyClaim } from "@/lib/server/serialize";
import { generateOrderNumber } from "@/lib/server/order-number";
import { CLOSED_CLAIM_STATUSES, getWarrantyExpiry } from "@/lib/warranty";

export const GET = withApiHandler(async () => {
  const user = await requireUser();
  await connectDB();
  const docs = await WarrantyClaim.find({ user: user._id }).sort({ createdAt: -1 });
  return jsonOk({ claims: docs.map((d) => serializeWarrantyClaim(d)) });
});

const claimSchema = z.object({
  orderNumber: z.string().min(1),
  itemIndex: z.number().int().min(0),
  issue: z.string().trim().min(10, "Describe the issue in at least 10 characters.").max(2000),
  // Only photos from our own upload route — never arbitrary external URLs rendered in admin.
  images: z
    .array(z.string().regex(/^\/uploads\/[\w-]+\.(png|jpg|webp|gif|svg)$/, "Invalid photo."))
    .max(5, "Up to 5 photos.")
    .default([]),
});

export const POST = withApiHandler(async (request: Request) => {
  const user = await requireUser();
  const { orderNumber, itemIndex, issue, images } = await parseBody(request, claimSchema);
  await connectDB();

  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.user.toString() !== user._id.toString()) throw new ApiError(403, "You don't have access to this order.");
  if (order.status !== "delivered") {
    throw new ApiError(400, "Warranty claims can only be raised for delivered orders.");
  }

  const item = order.items[itemIndex];
  if (!item) throw new ApiError(400, "That item isn't part of this order.");

  // Pre-snapshot orders don't carry warrantyMonths; fall back to the product's current value.
  const warrantyMonths =
    item.warrantyMonths ?? (await Product.findOne({ slug: item.productSlug }).select("warrantyMonths"))?.warrantyMonths;
  const statusHistory = (order.statusHistory ?? []).map((h) => ({ status: h.status ?? "", at: h.at as Date }));
  const expiresAt = getWarrantyExpiry({ status: order.status, statusHistory }, warrantyMonths ?? 0);
  if (!expiresAt) throw new ApiError(400, "This product isn't covered by a warranty.");
  if (expiresAt.getTime() < Date.now()) {
    throw new ApiError(400, `Warranty for this item expired on ${expiresAt.toLocaleDateString("en-IN")}.`);
  }

  // ponytail: check-then-create, a double-click race could open two claims; unique partial index if it matters.
  const existing = await WarrantyClaim.findOne({
    order: order._id,
    itemIndex,
    status: { $nin: CLOSED_CLAIM_STATUSES },
  });
  if (existing) throw new ApiError(409, `Claim ${existing.claimNumber} is already open for this item.`);

  const claim = await WarrantyClaim.create({
    claimNumber: generateOrderNumber().replace(/^SKX-/, "WC-"),
    user: user._id,
    order: order._id,
    orderNumber: order.orderNumber,
    itemIndex,
    productSlug: item.productSlug,
    productName: item.name,
    productImage: item.image,
    selectedVariants: item.selectedVariants ?? {},
    issue,
    images,
    warrantyExpiresAt: expiresAt,
    history: [{ status: "submitted", at: new Date() }],
  });

  return jsonOk({ claim: serializeWarrantyClaim(claim) }, 201);
});
