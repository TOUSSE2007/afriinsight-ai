import { NextResponse } from "next/server";
import { db } from "@/db";
import { loanApplications, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { predictLoan, type LoanInput } from "@/ai/predict";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (user.role === "officer") {
    const rows = await db
      .select({ app: loanApplications, customer: users })
      .from(loanApplications)
      .leftJoin(users, eq(users.id, loanApplications.userId))
      .orderBy(desc(loanApplications.createdAt));
    return NextResponse.json({ applications: rows });
  }
  const rows = await db
    .select()
    .from(loanApplications)
    .where(eq(loanApplications.userId, user.id))
    .orderBy(desc(loanApplications.createdAt));
  return NextResponse.json({ applications: rows.map((app) => ({ app, customer: user })) });
}

const num = (v: unknown, d = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
};

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();

  const input: LoanInput = {
    age: num(body.age, 30),
    monthlyIncome: num(body.monthlyIncome, 1),
    employmentStatus: String(body.employmentStatus ?? "employed"),
    employmentYears: num(body.employmentYears),
    accountAgeMonths: num(body.accountAgeMonths),
    savingsBalance: num(body.savingsBalance),
    transactionFrequency: num(body.transactionFrequency),
    averageBalance: num(body.averageBalance),
    previousDefaults: num(body.previousDefaults),
    existingLoans: num(body.existingLoans),
    loanAmount: num(body.loanAmount, 1),
    loanDurationMonths: num(body.loanDurationMonths, 12),
    purpose: String(body.purpose ?? "personal"),
    creditHistory: String(body.creditHistory ?? "none"),
  };

  // Loan approval AI runs, but result is ONLY for officer — customer gets pending
  const prediction = predictLoan(input);

  const inserted = await db
    .insert(loanApplications)
    .values({
      userId: user.id,
      ...input,
      repaymentProbability: prediction.probability,
      riskBand: prediction.riskBand,
      aiVerdict: prediction.verdict,
      aiFactors: prediction.factors,
      status: "pending",
    })
    .returning();

  // Return minimal info to customer — NO AI score
  return NextResponse.json({
    application: inserted[0],
    email: user.email,
    message: "Application submitted, pending officer review",
  });
}
