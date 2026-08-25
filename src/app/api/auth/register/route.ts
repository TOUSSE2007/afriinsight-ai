import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json();
  const { fullName, email, phone, password, role } = body ?? {};
  if (!fullName || !email || !password) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const existing = await db.select().from(users).where(eq(users.email, String(email).toLowerCase())).limit(1);
  if (existing.length) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const inserted = await db
    .insert(users)
    .values({
      fullName,
      email: String(email).toLowerCase(),
      phone: phone ?? null,
      passwordHash: hashPassword(password),
      role: role === "officer" ? "officer" : "customer",
    })
    .returning();
  await createSession(inserted[0].id);
  return NextResponse.json({ user: { id: inserted[0].id, role: inserted[0].role, fullName: inserted[0].fullName } });
}
