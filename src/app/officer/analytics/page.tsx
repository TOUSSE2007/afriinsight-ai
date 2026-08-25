import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { loanApplications, fraudEvents } from "@/db/schema";
import { desc } from "drizzle-orm";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "officer") redirect("/apply");

  const apps = await db.select().from(loanApplications).orderBy(desc(loanApplications.createdAt));
  const frauds = await db.select().from(fraudEvents);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <p className="text-sm font-bold uppercase tracking-widest text-red-600">Officer — Analytics</p>
      <h1 className="mt-2 text-4xl font-black">Banking Intelligence Dashboard</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Real-time analytics for Afriland First Bank — Model 1 Loan Approval + Model 2 Identity Theft
      </p>
      <div className="mt-8">
        <AnalyticsDashboard apps={apps as any} fraudEvents={frauds as any} />
      </div>
    </div>
  );
}
