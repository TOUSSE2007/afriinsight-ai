"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

type Res = { score: number; severity: string; reasons: string[]; action: string; flagged: boolean };

export function FraudSimulator() {
  const router = useRouter();
  const [res, setRes] = useState<Res | null>(null);
  const [loading, setLoading] = useState(false);
  const [showLockScreen, setShowLockScreen] = useState(false);

  useEffect(() => {
    if (res?.flagged) {
      setShowLockScreen(true);
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const beeps = [
          { freq: 880, duration: 0.15, delay: 0 },
          { freq: 880, duration: 0.15, delay: 0.25 },
          { freq: 1100, duration: 0.4, delay: 0.6 },
        ];
        beeps.forEach(({ freq, duration, delay }) => {
          setTimeout(() => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.value = freq;
            osc.connect(gain);
            gain.connect(ctx.destination);
            gain.gain.setValueAtTime(0.25, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
            osc.start();
            osc.stop(ctx.currentTime + duration);
          }, delay * 1000);
        });
      } catch {}
      const t = setTimeout(() => setShowLockScreen(false), 6000);
      return () => clearTimeout(t);
    }
  }, [res]);

  async function run(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setShowLockScreen(false);
    const fd = new FormData(e.currentTarget);
    const payload: any = Object.fromEntries(fd.entries());
    payload.bvnMismatch = fd.get("bvnMismatch") === "1" ? 1 : 0;
    payload.idInconsistent = fd.get("idInconsistent") === "1" ? 1 : 0;
    payload.locationMismatch = fd.get("locationMismatch") === "1" ? 1 : 0;
    payload.immediateMaxing = fd.get("immediateMaxing") === "1" ? 1 : 0;

    const r = await fetch("/api/fraud", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setRes(await r.json());
    setLoading(false);
    router.refresh();
  }

  const cls = "mt-1 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100";

  return (
    <>
      {/* STYLISH LIGHT RED LOCK SCREEN — Not aggressive, elegant */}
      {showLockScreen && res?.flagged && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 backdrop-blur-xl">
          <div className="absolute inset-0 bg-gradient-to-br from-red-50 via-rose-50 to-white opacity-90" />
          <div className="absolute inset-0 animate-[softPulse_2s_ease-in-out_infinite] bg-gradient-to-br from-red-100/50 to-transparent" />
          
          <div className="relative mx-4 w-full max-w-md rounded-[2rem] border border-red-200 bg-white p-10 text-center shadow-2xl shadow-red-100">
            {/* Stylish Lock Icon — SVG, not emoji */}
            <div className="mx-auto flex h-24 w-24 animate-[float_3s_ease-in-out_infinite] items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-red-700 shadow-xl shadow-red-200">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
                <path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1ZM12 3C13.654 3 15 4.346 15 6V8H9V6C9 4.346 10.346 3 12 3ZM12 12C13.105 12 14 12.895 14 14C14 15.105 13.105 16 12 16C10.895 16 10 15.105 10 14C10 12.895 10.895 12 12 12Z" fill="currentColor"/>
                <path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1Z" stroke="currentColor" strokeWidth="0.5" opacity="0.3"/>
              </svg>
            </div>
            
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-4 py-1 text-xs font-bold tracking-widest text-red-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-600"></span>
              IDENTITY THEFT DETECTED
            </div>
            
            <h1 className="mt-4 text-3xl font-black tracking-tight text-neutral-900">Security Alert</h1>
            <p className="mt-2 text-sm font-medium text-neutral-600">Synthetic Identity / Fake ID</p>
            
            <div className="mt-6 rounded-xl bg-red-50 p-4 text-left">
              <p className="text-xs font-bold uppercase tracking-widest text-red-600">Why flagged:</p>
              <ul className="mt-2 space-y-1 text-xs text-neutral-700">
                {res.reasons.slice(0, 3).map((r) => (
                  <li key={r} className="flex gap-2"><span className="text-red-500">•</span>{r}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-neutral-900 px-4 py-3 text-white">
              <div className="text-left">
                <p className="text-xs text-neutral-400">Risk Score</p>
                <p className="text-xl font-black text-red-400">{(res.score * 100).toFixed(1)}%</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-neutral-400">Severity</p>
                <p className="text-sm font-bold uppercase tracking-widest">{res.severity} 🔒</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-neutral-500">{res.action}</p>

            <button
              onClick={() => setShowLockScreen(false)}
              className="mt-6 w-full rounded-xl bg-neutral-900 py-3 text-sm font-bold text-white hover:bg-black"
            >
              Acknowledge & Investigate
            </button>
          </div>
          
          <style>{`
            @keyframes softPulse {
              0%, 100% { opacity: 0.5; }
              50% { opacity: 0.8; }
            }
            @keyframes float {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-6px); }
            }
          `}</style>
        </div>
      )}

      <form onSubmit={run} className="rounded-[1.5rem] border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1ZM12 12C13.105 12 14 12.895 14 14C14 15.105 13.105 16 12 16C10.895 16 10 15.105 10 14C10 12.895 10.895 12 12 12Z" fill="currentColor"/></svg>
          </div>
          <div>
            <h2 className="font-black text-neutral-900">Identity Theft Scanner</h2>
            <p className="text-xs text-neutral-500">Model 2 — Synthetic Identity • Light & Stylish</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-red-100 bg-red-50/50 p-3 text-xs">
          <p className="font-bold text-red-700">Identity Theft / Synthetic Identity</p>
          <p className="mt-1 text-neutral-600">Fake or stolen identity used to open an account or get a loan</p>
          <ul className="mt-2 list-disc pl-4 text-neutral-500">
            <li>Mismatched KYC details</li>
            <li>Brand-new account immediately maxing credit</li>
            <li>Inconsistent BVN/CNI data</li>
          </ul>
        </div>

        <label className="mt-4 block text-xs font-semibold text-neutral-700">
          Customer email (for log)
          <input name="email" className={cls} placeholder="customer@gmail.com" />
        </label>

        <label className="mt-3 block text-xs font-semibold text-neutral-700">
          KYC Mismatch Score (0 = match, 1 = major mismatch)
          <input name="kycMismatch" type="range" min="0" max="1" step="0.1" defaultValue="0.2" className="mt-1 w-full accent-red-600" />
        </label>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-neutral-700">
            Account Age (months)
            <input name="accountAgeMonths" type="number" min="0" max="360" defaultValue="2" className={cls} />
          </label>
          <label className="block text-xs font-semibold text-neutral-700">
            Credit Maxing Ratio (0-1)
            <input name="creditMaxingRatio" type="number" min="0" max="1" step="0.1" defaultValue="0.9" className={cls} />
          </label>
        </div>

        <label className="mt-3 flex items-center gap-2 text-xs font-semibold text-neutral-700">
          <input type="checkbox" name="immediateMaxing" value="1" defaultChecked className="rounded text-red-600" /> Brand-new account immediately maxing credit?
        </label>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-neutral-700">
            BVN / CNI Inconsistent?
            <select name="bvnMismatch" className={cls}>
              <option value="0">No — BVN matches</option>
              <option value="1">Yes — BVN mismatch / not found</option>
            </select>
          </label>
          <label className="block text-xs font-semibold text-neutral-700">
            ID Document Inconsistent?
            <select name="idInconsistent" className={cls}>
              <option value="0">No</option>
              <option value="1">Yes — Expiry / format issue</option>
            </select>
          </label>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block text-xs font-semibold text-neutral-700">
            Phone/Email Risk (0-1)
            <input name="phoneEmailRisk" type="number" min="0" max="1" step="0.1" defaultValue="0.8" className={cls} />
          </label>
          <label className="block text-xs font-semibold text-neutral-700">
            Failed KYC
            <input name="failedKyc" type="number" min="0" max="10" defaultValue="3" className={cls} />
          </label>
        </div>

        <label className="mt-3 block text-xs font-semibold text-neutral-700">
          Location Mismatch?
          <select name="locationMismatch" className={cls}>
            <option value="0">No</option>
            <option value="1">Yes — Far from branch</option>
          </select>
        </label>

        <button disabled={loading} className="mt-5 w-full rounded-xl bg-red-600 py-3 font-black text-white shadow-lg shadow-red-100 hover:bg-red-700 disabled:opacity-60">
          {loading ? "Scanning ID..." : "Scan for Identity Theft"}
        </button>

        {res && (
          <div className={`mt-5 rounded-xl border p-4 text-sm ${res.flagged ? "border-red-200 bg-red-50" : "border-green-200 bg-green-50"}`}>
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${res.flagged ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}>
                {res.flagged ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 1C9.243 1 7 3.243 7 6V8H6C4.895 8 4 8.895 4 10V20C4 21.105 4.895 22 6 22H18C19.105 22 20 21.105 20 20V10C20 8.895 19.105 8 18 8H17V6C17 3.243 14.757 1 12 1ZM12 12C13.105 12 14 12.895 14 14C14 15.105 13.105 16 12 16C10.895 16 10 15.105 10 14C10 12.895 10.895 12 12 12Z" fill="currentColor"/></svg>
                ) : (
                  "✓"
                )}
              </div>
              <div>
                <p className="text-2xl font-black" style={{ color: res.flagged ? "#DC2626" : "#16a34a" }}>
                  {(res.score * 100).toFixed(1)}%
                </p>
                <p className="text-xs capitalize text-neutral-600">
                  Severity: <b className={res.flagged ? "text-red-600" : "text-green-600"}>{res.severity}</b>
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs font-bold text-neutral-900">{res.action}</p>
            <ul className="mt-2 list-disc pl-4 text-xs text-neutral-600">
              {res.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            {res.flagged && (
              <button type="button" onClick={() => setShowLockScreen(true)} className="mt-4 w-full rounded-lg bg-neutral-900 py-2 text-xs font-bold text-white hover:bg-black">
                Show Stylish Light Red Lock Again
              </button>
            )}
          </div>
        )}
      </form>
    </>
  );
}
