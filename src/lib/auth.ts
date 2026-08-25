import crypto from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const SECRET = process.env.AUTH_SECRET ?? "afriinsight-dev-secret";

export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 32).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(test, "hex"));
}

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export async function createSession(userId: number) {
  const value = String(userId);
  const token = `${value}.${sign(value)}`;
  const store = await cookies();
  store.set("afri_session", token, { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
}

export async function destroySession() {
  const store = await cookies();
  store.delete("afri_session");
}

export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get("afri_session")?.value;
  if (!token) return null;
  const [value, sig] = token.split(".");
  if (!value || sig !== sign(value)) return null;
  const rows = await db.select().from(users).where(eq(users.id, Number(value))).limit(1);
  return rows[0] ?? null;
}
