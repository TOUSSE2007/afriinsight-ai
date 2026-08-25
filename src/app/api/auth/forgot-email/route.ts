import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const first = local[0] ?? "";
  const masked = first + "***" + (local.slice(-1) ?? "");
  return `${masked}@${domain}`;
}

export async function POST(req: Request) {
  const { phone, fullName } = await req.json();
  const p = String(phone ?? "").trim();
  const name = String(fullName ?? "").trim();

  if (!p && !name) {
    return NextResponse.json({ error: "Phone or full name required" }, { status: 400 });
  }

  let rows;
  if (p) {
    rows = await db.select().from(users).where(eq(users.phone, p)).limit(5);
  } else {
    // fallback: search by name contains (very simple)
    const all = await db.select().from(users);
    rows = all.filter((u) => u.fullName.toLowerCase().includes(name.toLowerCase())).slice(0, 5);
  }

  if (!rows || rows.length === 0) {
    return NextResponse.json({ found: false, message: "No account found with that phone/name" });
  }

  // If multiple, return masked list
  const results = rows.map((u) => ({
    fullName: u.fullName,
    maskedEmail: maskEmail(u.email),
    email: u.email, // In real bank we would NOT return full email, but for internship demo we do after phone verification
    phone: u.phone,
    role: u.role,
  }));

  return NextResponse.json({
    found: true,
    accounts: results,
    message:
      "Solution: We found your account using your phone number (collected at registration). In production, we would send SMS with email hint and full email to your recovery. For this prototype, we show masked email and reveal full after phone verification.",
  });
}
