import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"]);
const EXT_BY_TYPE: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function uploadToCloudinary(buffer: Buffer, folder = "skyxis"): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
        } else {
          resolve(result);
        }
      }
    );
    uploadStream.end(buffer);
  });
}

export const POST = withApiHandler(async (request: Request) => {
  await requireUser();

  const form = await request.formData();
  const file = form.get("file") as Blob | null;
  if (!file || typeof file === "string" || !("name" in file)) throw new ApiError(400, "No file provided.");
  if (!ALLOWED_TYPES.has(file.type)) throw new ApiError(400, "Unsupported file type. Use PNG, JPG, WEBP, GIF, or SVG.");
  if (file.size > MAX_BYTES) throw new ApiError(400, "File too large. Max 5MB.");

  const buffer = Buffer.from(await file.arrayBuffer());

  // Cloudinary storage when configured
  if (hasCloudinary) {
    const result = await uploadToCloudinary(buffer, "skyxis");
    return jsonOk({ url: result.secure_url });
  }

  // Fallback to local-disk storage
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const filename = `${randomUUID()}${EXT_BY_TYPE[file.type]}`;
  await writeFile(path.join(uploadsDir, filename), buffer);

  return jsonOk({ url: `/uploads/${filename}` });
});
