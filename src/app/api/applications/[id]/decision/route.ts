import { NextResponse } from "next/server";
import { db } from "@/db";
import { loanApplications, users, auditLogs } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { sendEmail } from "@/lib/mailer";
import { fmtMoney } from "@/lib/format";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const officer = await getCurrentUser();
  if (!officer || officer.role !== "officer") {
    return NextResponse.json({ error: "Officer access only" }, { status: 403 });
  }
  const { id } = await ctx.params;
  const { status, feedback } = await req.json();
  if (!["approved", "rejected", "under-review"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const rows = await db
    .select({ app: loanApplications, customer: users })
    .from(loanApplications)
    .leftJoin(users, eq(users.id, loanApplications.userId))
    .where(eq(loanApplications.id, Number(id)))
    .limit(1);
  const row = rows[0];
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const email = row.customer?.email ?? "";
  const subject = `AfriInsight AI — Loan Application #${row.app.id} ${status.toUpperCase()}`;
  const html = `
    <div style="font-family:Arial,sans-serif">
      <h2 style="color:#c8102e">AfriInsight AI — Afriland First Bank</h2>
      <p>Dear ${row.customer?.fullName ?? "Customer"},</p>
      <p>Your loan application of <b>${fmtMoney(row.app.loanAmount)} XAF</b> over ${row.app.loanDurationMonths} months has been <b>${status}</b>.</p>
      <p><b>AI repayment probability (officer analysis):</b> ${((row.app.repaymentProbability ?? 0) * 100).toFixed(1)}% (${row.app.riskBand})</p>
      <p><b>Officer feedback:</b> ${feedback ?? "—"}</p>
      <p>You can also see this status in your customer portal under My Applications.</p>
      <p>Regards,<br/>${officer.fullName}, Loan Officer</p>
    </div>`;
  const mail = await sendEmail(email, subject, html);

  const updated = await db
    .update(loanApplications)
    .set({ status, officerFeedback: feedback ?? null, emailSentTo: email })
    .where(eq(loanApplications.id, Number(id)))
    .returning();

  // Audit log — compliance
  await db.insert(auditLogs).values({
    officerId: officer.id,
    officerName: officer.fullName,
    action: `loan_${status}`,
    applicationId: Number(id),
    details: { feedback, aiProb: row.app.repaymentProbability, riskBand: row.app.riskBand, customerEmail: email },
  });

  return NextResponse.json({ application: updated[0], mail });
}
