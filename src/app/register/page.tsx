"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState(params.get("role") === "officer" ? "officer" : "customer");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: fd.get("fullName"),
        email: fd.get("email"),
        phone: fd.get("phone"),
        password: fd.get("password"),
        role,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Registration failed");
    router.push(role === "officer" ? "/officer" : "/apply");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-neutral-200 p-8 shadow-sm">
      <h2 className="text-2xl font-bold">Create your account</h2>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {["customer", "officer"].map((r) => (
          <button type="button" key={r} onClick={() => setRole(r)}
            className={`rounded-lg border px-4 py-3 text-sm font-bold capitalize ${role === r ? "border-red-600 bg-red-600 text-white" : "border-neutral-300"}`}>
            {r === "officer" ? "Loan officer" : "Customer"}
          </button>
        ))}
      </div>
      <label className="mt-5 block text-sm font-semibold">Full name
        <input name="fullName" required className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 focus:border-red-600 outline-none" />
      </label>
      <label className="mt-4 block text-sm font-semibold">Gmail address (decisions are sent here)
        <input name="email" type="email" required className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 focus:border-red-600 outline-none" />
      </label>
      <label className="mt-4 block text-sm font-semibold">Phone
        <input name="phone" className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 focus:border-red-600 outline-none" />
      </label>
      <label className="mt-4 block text-sm font-semibold">Password
        <input name="password" type="password" required minLength={6} className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 focus:border-red-600 outline-none" />
      </label>
      <button disabled={loading} className="mt-6 w-full rounded-lg bg-red-600 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-60">
        {loading ? "Creating…" : "Create account"}
      </button>
      <p className="mt-4 text-sm text-neutral-600">Already registered? <Link href="/login" className="font-semibold text-red-600">Login</Link></p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2">
      <div className="rounded-3xl bg-black p-10 text-white">
        <h1 className="text-3xl font-black">Join <span className="text-red-500">AfriInsight AI</span></h1>
        <p className="mt-4 text-neutral-400">Register once, then apply for credit in minutes. Our AI analyses your file instantly and a loan officer emails you the final verdict.</p>
        <ul className="mt-8 space-y-3 text-sm text-neutral-300">
          <li>✔ Instant AI repayment prediction</li>
          <li>✔ Transparent risk factors</li>
          <li>✔ Fraud-protected onboarding</li>
        </ul>
      </div>
      <Suspense fallback={<div className="p-8">Loading…</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
