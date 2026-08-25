import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { loanApplications } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { LoanForm } from "@/components/LoanForm";
import { fmtMoney } from "@/lib/format";

export default async function ApplyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "officer") redirect("/officer");

  const apps = await db
    .select()
    .from(loanApplications)
    .where(eq(loanApplications.userId, user.id))
    .orderBy(desc(loanApplications.createdAt));

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <p className="text-sm font-bold uppercase tracking-widest text-red-600">Customer portal</p>
      <h1 className="mt-2 text-4xl font-black">Loan application</h1>
      <p className="mt-2 max-w-2xl text-neutral-600">
        Hello {user.fullName}. Complete the form — your file is sent to the loan officer. AfriInsight AI analysis is
        visible <b>only to the officer</b>. You will receive the final decision by email at{" "}
        <span className="font-semibold">{user.email}</span>.
      </p>

      <LoanForm />

      <h2 className="mt-16 text-2xl font-black">My applications</h2>
      <p className="mt-2 text-sm text-neutral-600">
        You only see status and officer feedback — AI scores are officer-only for compliance.
      </p>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-neutral-200">
        <table className="w-full text-sm">
          <thead className="bg-black text-left text-white">
            <tr>
              {["#", "Amount", "Duration", "Purpose", "Status", "Officer feedback", "Email sent to"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {apps.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-neutral-500">
                  No applications yet.
                </td>
              </tr>
            )}
            {apps.map((a) => (
              <tr key={a.id} className="border-t border-neutral-200 odd:bg-gray-50">
                <td className="px-4 py-3">{a.id}</td>
                <td className="px-4 py-3" suppressHydrationWarning>
                  {fmtMoney(a.loanAmount)} XAF
                </td>
                <td className="px-4 py-3">{a.loanDurationMonths} mo</td>
                <td className="px-4 py-3 capitalize">{a.purpose}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      a.status === "approved"
                        ? "bg-green-100 text-green-800"
                        : a.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {a.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-600">{a.officerFeedback ?? "Pending officer review"}</td>
                <td className="px-4 py-3 text-neutral-500">{a.emailSentTo ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
