"use client";

import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import { fmtMoney } from "@/lib/format";
import { exportLoanPdf } from "./PdfExport";

export type OfficerItem = {
  id: number;
  customerName: string;
  customerEmail: string;
  loanAmount: number;
  loanDurationMonths: number;
  purpose: string;
  monthlyIncome: number;
  creditHistory: string;
  employmentStatus: string;
  previousDefaults: number;
  existingLoans: number;
  savingsBalance: number;
  repaymentProbability: number | null;
  riskBand: string | null;
  aiVerdict: string | null;
  aiFactors: { name: string; impact: string; weight: number }[];
  status: string;
  officerFeedback: string | null;
};

export function OfficerBoard({ items }: { items: OfficerItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(items[0]?.id ?? null);
  const [feedback, setFeedback] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 5;

  const filtered = useMemo(() => {
    return items.filter((a) => {
      const s = `${a.customerName} ${a.customerEmail} ${a.purpose}`.toLowerCase();
      if (search && !s.includes(search.toLowerCase())) return false;
      if (statusFilter !== "all" && a.status !== statusFilter) return false;
      if (riskFilter !== "all" && a.riskBand !== riskFilter) return false;
      return true;
    });
  }, [items, search, statusFilter, riskFilter]);

  const paged = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage) || 1;

  async function decide(id: number, status: string) {
    setBusy(id);
    const res = await fetch(`/api/applications/${id}/decision`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, feedback: feedback[id] ?? "" }),
    });
    const data = await res.json();
    setBusy(null);
    if (res.ok) {
      setToast(
        data.mail?.delivered
          ? `✓ Decision emailed to ${data.application.emailSentTo}`
          : `✓ Decision saved. Email simulated for ${data.application.emailSentTo} — set RESEND_API_KEY for real Gmail. Customer also sees it in portal.`
      );
      router.refresh();
    } else setToast(data.error ?? "Failed");
  }

  return (
    <div className="mt-10 space-y-4">
      {toast && <div className="rounded-xl bg-black px-5 py-3 text-sm text-white">{toast}</div>}

      {/* Search / Filter / Pagination — MUST HAVE */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search name, email, purpose..."
          className="min-w-[200px] flex-1 rounded-lg border border-neutral-300 px-4 py-2 text-sm outline-none focus:border-red-600"
        />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="under-review">Under Review</option>
        </select>
        <select value={riskFilter} onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }} className="rounded-lg border border-neutral-300 px-3 py-2 text-sm">
          <option value="all">All Risk</option>
          <option value="Low Risk">Low Risk</option>
          <option value="Moderate Risk">Moderate Risk</option>
          <option value="Elevated Risk">Elevated Risk</option>
          <option value="High Risk">High Risk</option>
        </select>
        <div className="flex items-center gap-2 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded border border-neutral-300 px-3 py-1 disabled:opacity-50">Prev</button>
          <span className="font-bold">{page}/{totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="rounded border border-neutral-300 px-3 py-1 disabled:opacity-50">Next</button>
        </div>
        <span className="text-sm text-neutral-500">{filtered.length} results</span>
      </div>

      <p className="text-sm text-neutral-600">
        Loan approval AI is <b>officer-only</b>. Customer never sees this. Fraud is separate at Fraud Monitoring Centre. PDF export for compliance.
      </p>

      {paged.length === 0 && <p className="text-neutral-500">No applications match filter.</p>}
      {paged.map((a) => {
        const p = (a.repaymentProbability ?? 0) * 100;
        return (
          <div key={a.id} className="overflow-hidden rounded-2xl border border-neutral-200 shadow-sm">
            <button onClick={() => setOpen(open === a.id ? null : a.id)} className="flex w-full flex-wrap items-center justify-between gap-4 bg-gray-50 px-6 py-4 text-left hover:bg-gray-100">
              <div>
                <p className="font-bold">#{a.id} · {a.customerName}</p>
                <p className="text-sm text-neutral-600" suppressHydrationWarning>
                  {a.customerEmail} · {fmtMoney(a.loanAmount)} XAF / {a.loanDurationMonths} mo · {a.purpose}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${p >= 72 ? "bg-green-100 text-green-800" : p >= 50 ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-700"}`}>
                  {p.toFixed(1)}% repay
                </span>
                <span className="rounded-full bg-neutral-200 px-3 py-1 text-xs font-bold capitalize">{a.status}</span>
              </div>
            </button>

            {open === a.id && (
              <div className="grid gap-8 px-6 py-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-red-600">Applicant profile</h3>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-sm md:grid-cols-3">
                    {[
                      ["Monthly income", `${fmtMoney(a.monthlyIncome)} XAF`],
                      ["Savings", `${fmtMoney(a.savingsBalance)} XAF`],
                      ["Employment", a.employmentStatus],
                      ["Credit history", a.creditHistory],
                      ["Previous defaults", a.previousDefaults],
                      ["Existing loans", a.existingLoans],
                    ].map(([k, v]) => (
                      <div key={String(k)} className="rounded-lg bg-gray-50 p-3">
                        <dt className="text-xs uppercase text-neutral-500">{k}</dt>
                        <dd className="font-semibold capitalize" suppressHydrationWarning>{v as string}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-red-700">AfriInsight AI — Loan Approval Engine (officer-only)</h3>
                    <p className="mt-2 text-5xl font-black text-red-600">{p.toFixed(1)}%</p>
                    <p className="text-sm text-neutral-600">probability of full repayment</p>
                    <div className="mt-3 h-2 w-full rounded-full bg-white">
                      <div className="h-2 rounded-full bg-red-600" style={{ width: `${Math.min(p, 100)}%` }} />
                    </div>
                    <p className="mt-4 rounded-lg border border-red-200 bg-white p-3 text-sm font-semibold">{a.aiVerdict} · {a.riskBand}</p>
                    <p className="mt-4 text-xs font-bold uppercase tracking-widest text-neutral-500">Explainability — top factors</p>
                    <ul className="mt-2 grid gap-1 text-sm md:grid-cols-2">
                      {a.aiFactors.map((f) => (
                        <li key={f.name} className="flex justify-between rounded bg-white px-3 py-2 shadow-sm">
                          <span className="capitalize">{f.name}</span>
                          <span className={f.impact === "positive" ? "font-bold text-green-700" : "font-bold text-red-700"}>{f.weight > 0 ? "+" : ""}{f.weight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-2xl bg-black p-6 text-white">
                  <h3 className="font-bold">Decision & PDF Export</h3>
                  <p className="mt-1 text-xs text-neutral-400">To: {a.customerEmail} — customer sees pending only</p>
                  <textarea
                    rows={5}
                    value={feedback[a.id] ?? a.officerFeedback ?? ""}
                    onChange={(e) => setFeedback({ ...feedback, [a.id]: e.target.value })}
                    placeholder="Feedback for customer..."
                    className="mt-3 w-full rounded-lg border border-neutral-700 bg-neutral-900 p-3 text-sm outline-none focus:border-red-600"
                  />
                  <div className="mt-3 flex flex-col gap-2">
                    <button disabled={busy === a.id} onClick={() => decide(a.id, "approved")} className="rounded-lg bg-green-600 py-2 text-sm font-bold hover:bg-green-700">Approve & email</button>
                    <button disabled={busy === a.id} onClick={() => decide(a.id, "rejected")} className="rounded-lg bg-red-600 py-2 text-sm font-bold hover:bg-red-700">Reject & email</button>
                    <button disabled={busy === a.id} onClick={() => decide(a.id, "under-review")} className="rounded-lg border border-neutral-600 py-2 text-sm font-bold">Keep under review</button>
                    <button onClick={() => exportLoanPdf(a, { fullName: a.customerName, email: a.customerEmail })} className="mt-2 rounded-lg bg-white py-2 text-sm font-bold text-black hover:bg-gray-100">📄 Export PDF Agreement</button>
                  </div>
                  <p className="mt-4 text-xs text-neutral-500">Fraud separate — use Fraud Monitoring Centre. Audit log tracks all decisions.</p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
