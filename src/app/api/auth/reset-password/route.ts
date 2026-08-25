import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, passwordResetCodes } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, code, newPassword } = await req.json();
  const clean = String(email ?? "").toLowerCase().trim();
  const c = String(code ?? "").trim();
  const pw = String(newPassword ?? "");

  if (!clean || !c || pw.length < 6) {
    return NextResponse.json({ error: "Email, code and password (min 6 chars) required" }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(passwordResetCodes)
    .where(and(eq(passwordResetCodes.email, clean), eq(passwordResetCodes.code, c)))
    .orderBy(desc(passwordResetCodes.createdAt))
    .limit(1);

  const rec = rows[0];
  if (!rec) return NextResponse.json({ error: "Invalid code" }, { status: 400 });
  if (rec.used) return NextResponse.json({ error: "Code already used" }, { status: 400 });
  if (new Date(rec.expiresAt).getTime() < Date.now()) return NextResponse.json({ error: "Code expired" }, { status: 400 });

  const userRows = await db.select().from(users).where(eq(users.email, clean)).limit(1);
  if (userRows.length === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await db.update(users).set({ passwordHash: hashPassword(pw) }).where(eq(users.email, clean));
  await db.update(passwordResetCodes).set({ used: true }).where(eq(passwordResetCodes.id, rec.id));

  return NextResponse.json({ ok: true });
}
