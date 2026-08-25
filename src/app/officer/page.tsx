import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { loanApplications, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { OfficerBoard } from "@/components/OfficerBoard";
import { modelInfo } from "@/ai/predict";

export const dynamic = "force-dynamic";

export default async function OfficerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "officer") redirect("/apply");

  const rows = await db
    .select({ app: loanApplications, customer: users })
    .from(loanApplications)
    .leftJoin(users, eq(users.id, loanApplications.userId))
    .orderBy(desc(loanApplications.createdAt));

  const items = rows.map((r) => ({
    ...r.app,
    customerName: r.customer?.fullName ?? "Unknown",
    customerEmail: r.customer?.email ?? "",
    aiFactors: (r.app.aiFactors as { name: string; impact: string; weight: number }[] | null) ?? [],
  }));

  const pending = items.filter((i) => i.status === "pending" || i.status === "under-review").length;
  const approved = items.filter((i) => i.status === "approved").length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <p className="text-sm font-bold uppercase tracking-widest text-red-600">Loan officer — AfriInsight AI</p>
      <h1 className="mt-2 text-4xl font-black">Loan approval dashboard</h1>
      <p className="mt-2 max-w-3xl text-sm text-neutral-600">
        This dashboard runs <b>Model 1: Loan Approval</b> only. Customers see only “pending” until you decide. Fraud
        detection is a completely separate system — use the Fraud Monitoring Centre to test different scenarios.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        {[
          { k: items.length, v: "Total applications" },
          { k: pending, v: "Awaiting decision" },
          { k: approved, v: "Approved" },
          { k: `${(modelInfo.loan.accuracy * 100).toFixed(1)}%`, v: "Loan model accuracy" },
        ].map((s) => (
          <div key={s.v} className="rounded-2xl border border-neutral-200 bg-gray-50 p-6">
            <p className="text-3xl font-black text-red-600">{s.k}</p>
            <p className="mt-1 text-sm text-neutral-600">{s.v}</p>
          </div>
        ))}
      </div>
      <OfficerBoard items={items as any} />
    </div>
  );
}
