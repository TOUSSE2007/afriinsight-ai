import Link from "next/link";
import { Hero } from "@/components/Hero";
import { modelInfo } from "@/ai/predict";
import { fmtMoney } from "@/lib/format";

const FEATURES = [
  { t: "AI Loan Approval", d: "Logistic-regression credit engine trained on 30,000 synthetic Afriland customer profiles predicts repayment probability and risk band — officer-only.", i: "🤖" },
  { t: "Explainable Verdicts", d: "Every decision ships with the top drivers — debt-to-income, credit history, savings buffer — so officers can justify outcomes.", i: "🧠" },
  { t: "Fraud Detection", d: "A second, separate model scores device changes, identity mismatch, velocity and location anomalies. Tested in its own fraud centre.", i: "🛡️" },
  { t: "Officer Workflow", d: "Customer only sees Pending. AI analysis is officer-only. Final feedback is emailed to customer's Gmail and visible in his portal.", i: "📨" },
];

export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="bg-black py-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 text-center md:grid-cols-4">
          {[
            { k: `${(modelInfo.loan.accuracy * 100).toFixed(1)}%`, v: "Credit model accuracy" },
            { k: fmtMoney(modelInfo.loan.samples), v: "Training records" },
            { k: `${(modelInfo.fraud.accuracy * 100).toFixed(1)}%`, v: "Fraud model accuracy" },
            { k: "< 2s", v: "Decision latency" },
          ].map((s) => (
            <div key={s.v} className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
              <p className="text-3xl font-black text-red-500" suppressHydrationWarning>{s.k}</p>
              <p className="mt-2 text-sm text-neutral-400">{s.v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="technology" className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-sm font-bold uppercase tracking-widest text-red-600">The technology</p>
        <h2 className="mt-3 text-4xl font-black">What powers AfriInsight AI</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.t} className="group rounded-2xl border border-neutral-200 bg-gray-50 p-7 transition hover:border-red-600 hover:shadow-xl">
              <div className="text-3xl">{f.i}</div>
              <h3 className="mt-4 text-lg font-bold">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-gray-100 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-4xl font-black">How it works (professional bank workflow)</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-4">
            {[
              ["01", "Register", "Create account with Gmail where decision will be emailed."],
              ["02", "Apply — Pending only", "Customer fills loan form and sees only 'Pending'. NO AI score shown."],
              ["03", "Officer runs AfriInsight AI", "Officer dashboard runs Model 1 (loan) and sees probability, risk band, explainability. Fraud is separate Model 2."],
              ["04", "Feedback by email", "Officer approves/rejects, customer gets email + sees status in portal."],
            ].map(([n, t, d]) => (
              <div key={n} className="border-l-4 border-red-600 pl-5">
                <p className="text-4xl font-black text-neutral-300">{n}</p>
                <h3 className="mt-2 text-lg font-bold">{t}</h3>
                <p className="mt-2 text-sm text-neutral-600">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap gap-4">
            <Link href="/apply" className="rounded-xl bg-red-600 px-7 py-3 font-bold text-white hover:bg-red-700">Start your application</Link>
            <Link href="/register?role=officer" className="rounded-xl border border-neutral-400 px-7 py-3 font-bold hover:border-red-600">Register as loan officer</Link>
          </div>
        </div>
      </section>
    </>
  );
}
