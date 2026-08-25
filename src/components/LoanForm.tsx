"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const NUM_FIELDS: { name: string; label: string; step?: string; min?: string; max?: string }[] = [
  { name: "age", label: "Age", min: "18", max: "70" },
  { name: "monthlyIncome", label: "Monthly income (XAF)", min: "10000" },
  { name: "employmentYears", label: "Years in current employment", step: "0.5", min: "0" },
  { name: "accountAgeMonths", label: "Age of bank account (months)", min: "0" },
  { name: "savingsBalance", label: "Savings balance (XAF)", min: "0" },
  { name: "transactionFrequency", label: "Monthly transactions", min: "0" },
  { name: "averageBalance", label: "Average account balance (XAF)", min: "0" },
  { name: "previousDefaults", label: "Previous defaults", min: "0", max: "10" },
  { name: "existingLoans", label: "Existing loans", min: "0", max: "10" },
  { name: "loanAmount", label: "Loan amount requested (XAF)", min: "50000" },
];

export function LoanForm() {
  const router = useRouter();
  const [result, setResult] = useState<{ id: number; email: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ocr, setOcr] = useState<{ name?: string; income?: string; idNumber?: string } | null>(null);
  const [docName, setDocName] = useState("");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocName(file.name);
    // Simulate OCR extraction
    setTimeout(() => {
      setOcr({
        name: "Extracted: TOUSSE TCHINDA (from CNI)",
        income: "Extracted: 450,000 XAF (from payslip)",
        idNumber: "Extracted: CNI 123456789 — Valid until 2030",
      });
    }, 800);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    // Validation
    const age = Number(fd.get("age"));
    if (age < 18 || age > 70) {
      setLoading(false);
      return setError("Age must be 18-70");
    }
    const payload = Object.fromEntries(fd.entries());
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, documentName: docName, ocrData: ocr }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Submission failed");
    setResult({ id: data.application.id, email: data.email ?? "" });
    (e.target as HTMLFormElement).reset();
    setOcr(null);
    setDocName("");
    router.refresh();
  }

  const input = "mt-1 w-full rounded-lg border border-neutral-300 bg-white px-4 py-3 outline-none focus:border-red-600";

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-3">
      <form onSubmit={submit} className="rounded-3xl border border-neutral-200 p-8 shadow-sm lg:col-span-2">
        <h2 className="text-xl font-bold">Personal & financial information</h2>
        <p className="mt-2 text-sm text-neutral-600">Fill your info. AfriInsight AI analyses on officer side only — you get email. Now with document upload + OCR simulation.</p>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {NUM_FIELDS.map((f) => (
            <label key={f.name} className="block text-sm font-semibold text-neutral-800">
              {f.label}
              <input name={f.name} type="number" min={f.min} max={f.max} step={f.step ?? "1"} required className={input} />
            </label>
          ))}
          <label className="block text-sm font-semibold text-neutral-800">
            Loan duration (months)
            <select name="loanDurationMonths" className={input} defaultValue="24">
              {[6, 12, 18, 24, 36, 48, 60].map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-neutral-800">
            Employment status
            <select name="employmentStatus" className={input} defaultValue="employed">
              {["employed", "self-employed", "civil-servant", "student", "unemployed"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-neutral-800">
            Loan purpose
            <select name="purpose" className={input} defaultValue="business">
              {["business", "education", "agriculture", "home", "vehicle", "personal", "medical"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold text-neutral-800">
            Credit history
            <select name="creditHistory" className={input} defaultValue="good">
              {["excellent", "good", "fair", "poor", "none"].map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
        </div>

        <h3 className="mt-8 text-sm font-bold uppercase tracking-widest text-red-600">Document Upload + OCR Simulation (NEW)</h3>
        <div className="mt-4 rounded-xl border border-dashed border-neutral-300 bg-gray-50 p-4">
          <label className="block text-sm font-semibold">Upload CNI / ID + Payslip (for KYC mismatch detection)
            <input type="file" accept=".jpg,.png,.pdf" onChange={handleFile} className="mt-2 w-full text-sm" />
          </label>
          {docName && <p className="mt-2 text-xs text-neutral-600">Selected: {docName}</p>}
          {ocr && (
            <div className="mt-3 rounded-lg bg-black p-3 text-xs text-green-400">
              <p className="font-bold text-white">OCR Simulation Result:</p>
              <p>{ocr.name}</p>
              <p>{ocr.income}</p>
              <p>{ocr.idNumber}</p>
              <p className="mt-2 text-neutral-500">In production: real OCR via Tesseract/Google Vision. For identity theft detection: compare OCR name vs form name → KYC mismatch score.</p>
            </div>
          )}
        </div>

        <button disabled={loading} className="mt-8 w-full rounded-xl bg-red-600 py-4 font-bold text-white hover:bg-red-700 disabled:opacity-60">
          {loading ? "Submitting..." : "Submit loan application"}
        </button>
      </form>

      <aside className="rounded-3xl bg-black p-8 text-white">
        <h2 className="text-lg font-bold">Application status</h2>
        {!result && (
          <div className="mt-4 space-y-3 text-sm text-neutral-400">
            <p>After submit, file sent to officer dashboard automatically.</p>
            <p className="rounded-lg border border-neutral-700 p-3 text-white">You will NOT see AI score — only officer sees AfriInsight AI analysis and sends feedback by email.</p>
            <p>Fraud detection (Identity Theft) is separate system at Fraud Monitoring Centre — red blipping lock when detected.</p>
            <p className="rounded-lg bg-neutral-900 p-3 text-xs">New: Document OCR + validation + audit log + analytics + search/filter + PDF export + FR/EN toggle + notifications + Docker.</p>
          </div>
        )}
        {result && (
          <div className="mt-5 space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-2xl">✓</div>
            <h3 className="text-xl font-bold">Application submitted!</h3>
            <p className="text-sm text-neutral-300">Your loan application <b>#{result.id}</b> is now <span className="rounded bg-yellow-500/20 px-2 py-1 text-yellow-400">pending</span>.</p>
            <p className="rounded-lg bg-neutral-900 p-4 text-sm text-neutral-300">Officer received file and will run AfriInsight AI (Model 1) on his side. You will receive decision by email at <b className="text-white">{result.email}</b>. Check My Applications table for status.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
