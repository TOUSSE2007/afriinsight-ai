"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error ?? "Login failed");
    router.push(data.user.role === "officer" ? "/officer" : "/apply");
    router.refresh();
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-2">
      <div className="rounded-3xl bg-black p-10 text-white">
        <h1 className="text-3xl font-black">
          Welcome back to <span className="text-red-500">AfriInsight AI</span>
        </h1>
        <p className="mt-4 text-neutral-400">
          Sign in to submit a loan application or, if you are a loan officer, to review AI verdicts on your dashboard.
        </p>
        <div className="mt-8 rounded-xl border border-neutral-800 bg-neutral-900 p-4 text-sm">
          <p className="font-bold text-white">360° Recovery (new):</p>
          <ul className="mt-2 list-disc pl-5 text-neutral-400">
            <li>Forgot password? Code sent to your Gmail</li>
            <li>Forgot email? Recover via phone number collected at registration</li>
          </ul>
        </div>
      </div>
      <form onSubmit={submit} className="rounded-3xl border border-neutral-200 p-8 shadow-sm">
        <h2 className="text-2xl font-bold">Login</h2>
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <label className="mt-6 block text-sm font-semibold">
          Email
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
          />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Password
          <input
            name="password"
            type="password"
            required
            className="mt-1 w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
          <Link href="/forgot-password" className="text-red-600 hover:underline">
            Forgot password? → Code to Gmail
          </Link>
          <span className="text-neutral-300">·</span>
          <Link href="/forgot-email" className="text-neutral-600 hover:underline">
            Forgot email? → Recover via phone
          </Link>
        </div>
        <button
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-red-600 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="mt-4 text-sm text-neutral-600">
          No account? <Link href="/register" className="font-semibold text-red-600">Register</Link>
        </p>
      </form>
    </div>
  );
}
