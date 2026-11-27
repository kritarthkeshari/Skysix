import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { HydratedDocument } from "mongoose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/server/db";
import { User, type UserDoc } from "@/lib/server/models/User";
import { ApiError } from "@/lib/server/api-helpers";

/** The type every findById/findOne on User actually returns — has .save(), unlike the plain UserDoc shape. */
type HydratedUser = HydratedDocument<UserDoc>;

export const SESSION_COOKIE = "skyxis_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set. Add it to your environment (see .env.example).");
  return secret;
}

export interface SessionPayload {
  sub: string;
  role: "customer" | "admin";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** Cryptographically-random 6-digit code, used for the register OTP and reset-password flows. */
export function generateOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export function signSessionToken(payload: SessionPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: SESSION_MAX_AGE_SECONDS });
}

function verifySessionToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as SessionPayload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(userId: string, role: "customer" | "admin"): Promise<void> {
  const token = signSessionToken({ sub: userId, role });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Public user shape safe to send to the client — never includes passwordHash. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: "customer" | "admin";
  status: "active" | "disabled";
}

export function toPublicUser(user: HydratedUser): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone ?? undefined,
    avatarUrl: user.avatarUrl ?? undefined,
    role: user.role as "customer" | "admin",
    status: user.status as "active" | "disabled",
  };
}

/** Returns the logged-in user's full Mongoose document, or null if not authenticated. */
export async function getCurrentUser(): Promise<HydratedUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  await connectDB();
  const user = await User.findById(payload.sub);
  if (!user || user.status === "disabled") return null;
  return user;
}

export async function requireUser(): Promise<HydratedUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "Please log in to continue.");
  return user;
}

export async function requireAdmin(): Promise<HydratedUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new ApiError(403, "Admin access required.");
  return user;
}
