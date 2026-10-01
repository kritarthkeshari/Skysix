import mongoose from "mongoose";

/**
 * Cached across hot reloads / route handler invocations so we don't open a new
 * connection per request in dev, and reuse the pool in production.
 */
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __skyxisMongoose: MongooseCache | undefined;
}

const cache: MongooseCache = global.__skyxisMongoose ?? { conn: null, promise: null };
global.__skyxisMongoose = cache;

export async function connectDB(): Promise<typeof mongoose> {
  let MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not set. Add it to your environment (see .env.example).");
  }

  // Force authSource=admin if it's missing and we're connecting to a specific database path
  if (!MONGODB_URI.includes("authSource=admin")) {
    MONGODB_URI += MONGODB_URI.includes("?") ? "&authSource=admin" : "?authSource=admin";
  }

  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false }).catch((err) => {
      cache.promise = null;
      throw err;
    });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
