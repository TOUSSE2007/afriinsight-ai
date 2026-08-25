"use client";
import { fmtMoney } from "@/lib/format";

type App = { status: string; riskBand: string | null; repaymentProbability: number | null; loanAmount: number; purpose: string; createdAt: string };

export function AnalyticsDashboard({ apps, fraudEvents }: { apps: App[]; fraudEvents: { severity: string }[] }) {
  const total = apps.length;
  const approved = apps.filter((a) => a.status === "approved").length;
  const rejected = apps.filter((a) => a.status === "rejected").length;
  const pending = apps.filter((a) => a.status === "pending").length;
  const approvalRate = total ? (approved / total) * 100 : 0;
  const avgProb = total ? apps.reduce((s, a) => s + (a.repaymentProbability ?? 0), 0) / total * 100 : 0;

  const riskCounts = { "Low Risk": 0, "Moderate Risk": 0, "Elevated Risk": 0, "High Risk": 0 } as any;
  apps.forEach((a) => { if (a.riskBand && riskCounts[a.riskBand] !== undefined) riskCounts[a.riskBand]++; });

  const purposeCounts: Record<string, number> = {};
  apps.forEach((a) => { purposeCounts[a.purpose] = (purposeCounts[a.purpose] ?? 0) + 1; });

  const fraudCritical = fraudEvents.filter((f) => f.severity === "critical").length;
  const fraudHigh = fraudEvents.filter((f) => f.severity === "high").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          { k: total, v: "Total Applications", c: "text-black" },
          { k: `${approvalRate.toFixed(1)}%`, v: "Approval Rate", c: "text-green-600" },
          { k: `${avgProb.toFixed(1)}%`, v: "Avg Repayment Prob", c: "text-red-600" },
          { k: fraudCritical + fraudHigh, v: "Critical/High Fraud", c: "text-red-700" },
        ].map((s) => (
          <div key={s.v} className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <p className={`text-3xl font-black ${s.c}`}>{s.k as any}</p>
            <p className="mt-1 text-sm text-neutral-600">{s.v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h3 className="font-bold">Status Distribution</h3>
          <div className="mt-4 space-y-3">
            {[
              { l: "Approved", v: approved, col: "bg-green-600" },
              { l: "Pending", v: pending, col: "bg-yellow-500" },
              { l: "Rejected", v: rejected, col: "bg-red-600" },
            ].map((r) => (
              <div key={r.l} className="flex items-center gap-3">
                <span className="w-20 text-sm">{r.l}</span>
                <div className="h-3 flex-1 rounded-full bg-gray-100">
                  <div className={`h-3 rounded-full ${r.col}`} style={{ width: `${total ? (r.v / total) * 100 : 0}%` }} />
                </div>
                <span className="w-8 text-sm font-bold">{r.v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h3 className="font-bold">Risk Bands (Model 1)</h3>
          <div className="mt-4 space-y-3">
            {Object.entries(riskCounts).map(([k, v]) => (
              <div key={k} className="flex items-center gap-3">
                <span className="w-28 text-sm">{k}</span>
                <div className="h-3 flex-1 rounded-full bg-gray-100">
                  <div className="h-3 rounded-full bg-red-600" style={{ width: `${total ? ((v as number) / total) * 100 : 0}%` }} />
                </div>
                <span className="w-8 text-sm font-bold">{v as number}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <h3 className="font-bold">Loan Purpose</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {Object.entries(purposeCounts).map(([k, v]) => (
              <span key={k} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold capitalize">
                {k}: {v}
              </span>
            ))}
            {Object.keys(purposeCounts).length === 0 && <span className="text-sm text-neutral-500">No data</span>}
          </div>
        </div>

        <div className="rounded-2xl bg-black p-6 text-white">
          <h3 className="font-bold">Fraud — Identity Theft (Model 2)</h3>
          <p className="mt-2 text-sm text-neutral-400">Separate system — red blipping lock when critical</p>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-red-900/30 p-3">
              <p className="text-2xl font-black text-red-500">{fraudCritical}</p>
              <p className="text-xs">Critical 🔒</p>
            </div>
            <div className="rounded-xl bg-yellow-900/20 p-3">
              <p className="text-2xl font-black text-yellow-500">{fraudHigh}</p>
              <p className="text-xs">High</p>
            </div>
            <div className="rounded-xl bg-neutral-800 p-3">
              <p className="text-2xl font-black">{fraudEvents.length}</p>
              <p className="text-xs">Total tests</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-neutral-500">Model 2 detects: KYC mismatch, new account maxing credit, BVN inconsistency</p>
        </div>
      </div>
    </div>
  );
}
