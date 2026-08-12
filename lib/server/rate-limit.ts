import { ApiError } from "@/lib/server/api-helpers";

/**
 * In-memory fixed-window rate limiter, keyed by IP + a route-specific bucket name.
 * Good enough for a single Node process (this app's deployment target — see Dockerfile,
 * one `node server.js`). Scaling to multiple instances would need a shared store (Redis)
 * instead of this Map; noted here rather than silently left as a gap.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();

// Periodic sweep so the Map doesn't grow unbounded across a long-running process.
setInterval(
  () => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt < now) buckets.delete(key);
    }
  },
  10 * 60 * 1000
).unref?.();

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/** Throws 429 once `limit` requests land within `windowMs` for this key. */
export function rateLimit(request: Request, bucketName: string, limit: number, windowMs: number): void {
  const key = `${bucketName}:${getClientIp(request)}`;
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    throw new ApiError(429, "Too many attempts. Please wait a minute and try again.");
  }
}
