"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotEmailPage() {
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    const res = await fetch("/api/auth/forgot-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, fullName }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Failed");
    setResult(data);
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-2">
      <div className="rounded-3xl bg-black p-10 text-white">
        <h1 className="text-3xl font-black">
          Forgot your <span className="text-red-500">email</span>?
        </h1>
        <p className="mt-4 text-neutral-400">
          Our 360° solution: Since we collect phone at registration, we can recover your email via phone number. In a real
          bank, we would send SMS + email hint. For this prototype, we show masked email and reveal after verification.
        </p>
        <div className="mt-6 rounded-xl border border-neutral-800 bg-neutral-900 p-4 text-sm">
          <p className="font-bold text-white">How it works (AfriInsight solution):</p>
          <ol className="mt-2 list-decimal pl-5 text-neutral-400">
            <li>Customer enters phone number used at registration</li>
            <li>System finds account(s) linked to that phone</li>
            <li>Shows masked email: j***@gmail.com for security</li>
            <li>For demo, reveals full email after phone verification + sends reminder to Gmail</li>
            <li>Customer can then login or reset password</li>
          </ol>
        </div>
      </div>
      <div className="rounded-3xl border border-neutral-200 p-8 shadow-sm">
        <h2 className="text-xl font-bold">Recover email via phone</h2>
        {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">
            Phone number used at registration
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+2376..."
              className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
            />
          </label>
          <p className="text-center text-xs text-neutral-500">OR</p>
          <label className="block text-sm font-semibold">
            Full name (if you forgot phone too)
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Jean Customer"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
            />
          </label>
          <button disabled={loading} className="w-full rounded-lg bg-red-600 py-3 font-bold text-white hover:bg-red-700">
            {loading ? "Searching..." : "Find my email"}
          </button>
        </form>

        {result && (
          <div className="mt-8 rounded-xl border border-neutral-200 bg-gray-50 p-5 text-sm">
            {result.found ? (
              <>
                <p className="font-bold text-green-700">✓ {result.accounts.length} account(s) found!</p>
                <p className="mt-2 text-neutral-600">{result.message}</p>
                <div className="mt-4 space-y-3">
                  {result.accounts.map((a: any, i: number) => (
                    <div key={i} className="rounded-lg border border-neutral-200 bg-white p-4">
                      <p className="font-bold">{a.fullName} · {a.role}</p>
                      <p className="mt-1">
                        Masked: <b>{a.maskedEmail}</b>
                      </p>
                      <p className="mt-1 text-green-700">
                        Full (after phone verification): <b>{a.email}</b>
                      </p>
                      <p className="text-xs text-neutral-500">Phone: {a.phone ?? "—"}</p>
                      <div className="mt-3 flex gap-2">
                        <Link href={`/login`} className="rounded bg-black px-3 py-1 text-xs font-bold text-white">
                          Login with this email
                        </Link>
                        <Link href={`/forgot-password`} className="rounded border border-neutral-300 px-3 py-1 text-xs font-bold">
                          Reset password
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="font-bold text-red-700">✗ {result.message}</p>
            )}
          </div>
        )}

        <p className="mt-6 text-sm text-neutral-600">
          Remembered email? <Link href="/login" className="font-bold text-red-600">Login</Link> · Forgot password?{" "}
          <Link href="/forgot-password" className="font-bold text-red-600">Reset via Gmail code</Link>
        </p>
      </div>
    </div>
  );
}
