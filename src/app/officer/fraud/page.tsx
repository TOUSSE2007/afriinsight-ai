import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { fraudEvents } from "@/db/schema";
import { desc } from "drizzle-orm";
import { modelInfo } from "@/ai/predict";
import { FraudSimulator } from "@/components/FraudSimulator";
import { fmtMoney, fmtDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function FraudPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "officer") redirect("/apply");

  const events = await db.select().from(fraudEvents).orderBy(desc(fraudEvents.createdAt)).limit(100);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <p className="text-sm font-bold uppercase tracking-widest text-red-600">Model 2 — Identity Theft Intelligence</p>
      <h1 className="mt-2 text-4xl font-black">Identity Theft Detection Centre</h1>
      <p className="mt-2 max-w-3xl text-sm text-neutral-600">Light, stylish, professional — not aggressive red. Focus on synthetic identity.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.5rem] border border-red-100 bg-red-50/50 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1ZM12 12C13.105 12 14 12.895 14 14C14 15.105 13.105 16 12 16C10.895 16 10 15.105 10 14C10 12.895 10.895 12 12 12Z" fill="currentColor"/></svg>
          </div>
          <h3 className="mt-3 font-black text-neutral-900">Identity Theft</h3>
          <p className="mt-1 text-sm text-neutral-600">Fake or stolen identity used to open an account or get a loan</p>
        </div>
        <div className="rounded-[1.5rem] border border-neutral-200 bg-white p-6 shadow-sm">
          <h3 className="font-black">Signs</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex gap-2"><span className="text-red-500">•</span> Mismatched KYC details</li>
            <li className="flex gap-2"><span className="text-red-500">•</span> Brand-new account immediately maxing credit</li>
            <li className="flex gap-2"><span className="text-red-500">•</span> Inconsistent BVN/CNI data</li>
          </ul>
        </div>
        <div className="rounded-[1.5rem] bg-neutral-900 p-6 text-white">
          <h3 className="font-bold">Model 2</h3>
          <p className="mt-2 text-sm text-neutral-400" suppressHydrationWarning>
            Logistic Regression — {fmtMoney(modelInfo.fraud.samples)} records — {(modelInfo.fraud.accuracy * 100).toFixed(1)}% accuracy
            <br />
            Stylish light red alert + elegant lock + soft beep
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="overflow-hidden rounded-[1.5rem] border border-neutral-200 bg-white shadow-sm lg:col-span-2">
          <div className="bg-neutral-900 px-6 py-4 text-white">
            <h2 className="font-bold">Identity Theft Events</h2>
            <p className="text-xs text-neutral-400">Separate from loan approval — light & stylish</p>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left">
              <tr>
                {["Time", "Email", "Score", "Severity", "Action"].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold text-neutral-600">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1ZM12 12C13.105 12 14 12.895 14 14C14 15.105 13.105 16 12 16C10.895 16 10 15.105 10 14C10 12.895 10.895 12 12 12Z" fill="currentColor"/></svg>
                    </div>
                    <p className="mt-3 text-sm text-neutral-600">No tests yet — use scanner on right. Stylish light red lock when fraud detected.</p>
                  </td>
                </tr>
              )}
              {events.map((e) => (
                <tr key={e.id} className="border-t border-neutral-100">
                  <td className="px-4 py-3 text-xs text-neutral-500" suppressHydrationWarning>
                    {fmtDate(e.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-xs">{e.email ?? "—"}</td>
                  <td className="px-4 py-3 text-sm font-bold">{(e.score * 100).toFixed(1)}%</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                        e.severity === "critical" ? "bg-red-50 text-red-700 ring-1 ring-red-200" : e.severity === "high" ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {e.severity === "critical" && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1ZM12 12C13.105 12 14 12.895 14 14C14 15.105 13.105 16 12 16C10.895 16 10 15.105 10 14C10 12.895 10.895 12 12 12Z" fill="currentColor"/></svg>
                      )}
                      {e.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-neutral-600">{e.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <FraudSimulator />
      </div>
    </div>
  );
}
