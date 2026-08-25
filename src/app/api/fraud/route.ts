import { NextResponse } from "next/server";
import { db } from "@/db";
import { fraudEvents } from "@/db/schema";
import { desc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { predictFraud } from "@/ai/predict";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "officer") return NextResponse.json({ error: "Officer access only" }, { status: 403 });
  const events = await db.select().from(fraudEvents).orderBy(desc(fraudEvents.createdAt)).limit(100);
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const body = await req.json();
  const n = (v: unknown, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
  const result = predictFraud({
    kycMismatch: n(body.kycMismatch ?? body.kyc_mismatch ?? 0),
    accountAgeMonths: n(body.accountAgeMonths ?? body.account_age ?? 12),
    creditMaxingRatio: n(body.creditMaxingRatio ?? body.credit_maxing ?? 0.2),
    bvnMismatch: n(body.bvnMismatch ?? body.bvn ?? 0),
    idInconsistent: n(body.idInconsistent ?? body.id_inconsistent ?? 0),
    phoneEmailRisk: n(body.phoneEmailRisk ?? body.phone_email_risk ?? 0.1),
    immediateMaxing: n(body.immediateMaxing ?? body.immediate_maxing ?? 0),
    locationMismatch: n(body.locationMismatch ?? 0),
    failedKyc: n(body.failedKyc ?? body.failed_kyc ?? 0),
  });
  await db.insert(fraudEvents).values({
    email: body.email ?? null,
    score: result.score,
    severity: result.severity,
    reasons: result.reasons,
    action: result.action,
  });
  return NextResponse.json(result);
}
