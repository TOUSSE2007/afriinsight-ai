"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoCode, setDemoCode] = useState("");

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMsg("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Failed");
    setMsg("Verification code sent to your Gmail! Check inbox and spam. Code expires in 15 min.");
    if (data.codeForDemo) setDemoCode(data.codeForDemo);
    setStep(2);
  }

  async function resetPw(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Failed");
    setMsg("Password reset successful! You can now login.");
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-6 py-16 md:grid-cols-2">
      <div className="rounded-3xl bg-black p-10 text-white">
        <h1 className="text-3xl font-black">
          Forgot your <span className="text-red-500">password</span>?
        </h1>
        <p className="mt-4 text-neutral-400">
          No stress! AfriInsight AI is 360° — if you have your Gmail, we send a 6-digit verification code instantly and
          you regain access.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-neutral-300">
          <li>✓ Code sent to Gmail (via Resend / simulated in console)</li>
          <li>✓ Expires in 15 minutes</li>
          <li>✓ Then set new password</li>
        </ul>
      </div>
      <div className="rounded-3xl border border-neutral-200 p-8 shadow-sm">
        {step === 1 ? (
          <form onSubmit={requestCode}>
            <h2 className="text-xl font-bold">Step 1 — Enter your Gmail</h2>
            {error && <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {msg && <p className="mt-3 rounded bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
            <label className="mt-6 block text-sm font-semibold">
              Your registered Gmail
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
                placeholder="you@gmail.com"
              />
            </label>
            <button disabled={loading} className="mt-6 w-full rounded-lg bg-red-600 py-3 font-bold text-white hover:bg-red-700">
              {loading ? "Sending code..." : "Send verification code"}
            </button>
            <p className="mt-4 text-sm text-neutral-600">
              Forgot email? <Link href="/forgot-email" className="font-bold text-red-600">Recover email via phone</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={resetPw}>
            <h2 className="text-xl font-bold">Step 2 — Enter code + new password</h2>
            {error && <p className="mt-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {msg && <p className="mt-3 rounded bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
            {demoCode && (
              <p className="mt-3 rounded bg-yellow-50 p-3 text-sm text-yellow-800">
                Demo mode (no RESEND_API_KEY): your code is <b>{demoCode}</b> — also check terminal where yarn dev runs
              </p>
            )}
            <p className="mt-2 text-sm text-neutral-600">
              Code sent to <b>{email}</b>
            </p>
            <label className="mt-4 block text-sm font-semibold">
              6-digit code
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={6}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 tracking-[0.3em] outline-none focus:border-red-600"
                placeholder="123456"
              />
            </label>
            <label className="mt-4 block text-sm font-semibold">
              New password (min 6 chars)
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
              />
            </label>
            <button disabled={loading} className="mt-6 w-full rounded-lg bg-black py-3 font-bold text-white hover:bg-neutral-800">
              {loading ? "Resetting..." : "Reset password"}
            </button>
            <div className="mt-4 flex gap-3 text-sm">
              <button type="button" onClick={() => setStep(1)} className="text-neutral-600 underline">
                Back
              </button>
              <Link href="/login" className="font-bold text-red-600">
                Go to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
