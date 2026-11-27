import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { v2 as cloudinary, UploadApiResponse } from "cloudinary";
import { requireUser } from "@/lib/server/auth";
import { ApiError, jsonOk, withApiHandler } from "@/lib/server/api-helpers";
import { rateLimit } from "@/lib/server/rate-limit";

const MAX_BYTES = 5 * 1024 * 1024;
// SVG is intentionally NOT allowed: it can embed <script>, and the local-disk fallback serves
// uploads same-origin, which would make a malicious SVG a stored-XSS vector. Raster formats only.
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const EXT_BY_TYPE: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
};
// Magic-byte signatures so we trust the real file contents, not the client-supplied MIME type.
const MAGIC: Record<string, (b: Buffer) => boolean> = {
  "image/png": (b) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/jpeg": (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/webp": (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  "image/gif": (b) => b.length > 6 && b.toString("ascii", 0, 3) === "GIF",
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
  // Cap how many uploads a single client can push through, so an authenticated account can't be
  // used to flood storage/bandwidth.
  rateLimit(request, "upload", 30, 60_000);

  const form = await request.formData();
  const file = form.get("file") as Blob | null;
  if (!file || typeof file === "string" || !("name" in file)) throw new ApiError(400, "No file provided.");
  if (!ALLOWED_TYPES.has(file.type)) throw new ApiError(400, "Unsupported file type. Use PNG, JPG, WEBP, or GIF.");
  if (file.size > MAX_BYTES) throw new ApiError(400, "File too large. Max 5MB.");

  const buffer = Buffer.from(await file.arrayBuffer());
  // Trust the bytes, not the client-supplied MIME: the file must actually be the image it claims.
  if (!MAGIC[file.type]?.(buffer)) throw new ApiError(400, "File contents don't match an allowed image format.");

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
