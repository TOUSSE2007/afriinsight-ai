import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, passwordResetCodes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { sendEmail } from "@/lib/mailer";

function genCode() {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
}

export async function POST(req: Request) {
  const { email } = await req.json();
  const clean = String(email ?? "").toLowerCase().trim();
  if (!clean) return NextResponse.json({ error: "Email required" }, { status: 400 });

  const rows = await db.select().from(users).where(eq(users.email, clean)).limit(1);
  if (rows.length === 0) {
    // Don't reveal if email exists — still return success for security, but in demo we tell
    return NextResponse.json({ ok: true, message: "If account exists, code sent" });
  }

  const code = genCode();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min

  await db.insert(passwordResetCodes).values({
    email: clean,
    code,
    expiresAt,
    used: false,
  });

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px">
      <h2 style="color:#c8102e">AfriInsight AI — Password Reset</h2>
      <p>Hello ${rows[0].fullName},</p>
      <p>You requested to reset your password. Use this verification code:</p>
      <div style="font-size:32px;font-weight:900;letter-spacing:6px;background:#000;color:#fff;padding:16px 24px;border-radius:12px;text-align:center;margin:20px 0">
        ${code}
      </div>
      <p>This code expires in <b>15 minutes</b>.</p>
      <p>If you didn't request this, ignore this email.</p>
      <p style="color:#666;font-size:12px">AfriInsight AI — Afriland First Bank</p>
    </div>`;

  const mail = await sendEmail(clean, `AfriInsight AI — Your verification code is ${code}`, html);

  return NextResponse.json({ ok: true, simulated: mail.simulated, codeForDemo: process.env.NODE_ENV !== "production" ? code : undefined });
}
