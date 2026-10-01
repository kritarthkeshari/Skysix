import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";

// Local-disk image upload, open to any logged-in user: admin forms (categories, products,
// coupons, banners) and customer-submitted content (review photos) both go through this.
// No external storage provider is configured yet — swap this for Cloudinary/S3 later
// by changing only this route; every caller just does `POST /api/upload` and gets `{ url }`.
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"]);
const EXT_BY_TYPE: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

export const POST = withApiHandler(async (request: Request) => {
  await requireUser();

  const form = await request.formData();
  const file = form.get("file") as Blob | null;
  if (!file || typeof file === "string" || !("name" in file)) throw new ApiError(400, "No file provided.");
  if (!ALLOWED_TYPES.has(file.type)) throw new ApiError(400, "Unsupported file type. Use PNG, JPG, WEBP, GIF, or SVG.");
  if (file.size > MAX_BYTES) throw new ApiError(400, "File too large. Max 5MB.");

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const filename = `${randomUUID()}${EXT_BY_TYPE[file.type]}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadsDir, filename), buffer);

  return jsonOk({ url: `/uploads/${filename}` });
});
