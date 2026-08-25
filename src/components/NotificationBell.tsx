"use client";
import { useEffect, useState } from "react";

export function NotificationBell() {
  const [count, setCount] = useState(0);
  const [last, setLast] = useState(0);
  const [showPopup, setShowPopup] = useState(false);
  const [newApp, setNewApp] = useState<any>(null);

  function playLoudNotification() {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      // Play 2 loud beeps + 1 long beep
      const beeps = [
        { freq: 1000, duration: 0.2, delay: 0 },
        { freq: 1000, duration: 0.2, delay: 0.3 },
        { freq: 1200, duration: 0.5, delay: 0.7 },
      ];
      beeps.forEach(({ freq, duration, delay }) => {
        setTimeout(() => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq;
          osc.connect(gain);
          gain.connect(ctx.destination);
          gain.gain.setValueAtTime(0.5, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
          osc.start();
          osc.stop(ctx.currentTime + duration);
        }, delay * 1000);
      });
    } catch {}
  }

  function showBrowserNotification(app: any) {
    if ("Notification" in window) {
      if (Notification.permission === "granted") {
        new Notification("🔔 New Loan Application — AfriInsight AI", {
          body: `New application #${app.id} from ${app.customerName} — ${app.loanAmount} XAF — ${app.purpose}`,
          icon: "/images/afriland-logo.png",
        });
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((perm) => {
          if (perm === "granted") {
            new Notification("🔔 New Loan Application — AfriInsight AI", {
              body: `New application #${app.id} from ${app.customerName}`,
              icon: "/images/afriland-logo.png",
            });
          }
        });
      }
    }
  }

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/applications");
        if (!res.ok) return;
        const data = await res.json();
        const all = data.applications ?? [];
        const pendingApps = all.filter((r: any) => r.app?.status === "pending");
        const pendingCount = pendingApps.length;

        if (pendingCount > last && last !== 0) {
          // New application arrived!
          const newest = pendingApps[0];
          const appData = {
            id: newest.app?.id,
            customerName: newest.customer?.fullName ?? "Customer",
            loanAmount: newest.app?.loanAmount,
            purpose: newest.app?.purpose,
          };
          setNewApp(appData);
          setShowPopup(true);
          playLoudNotification();
          showBrowserNotification(appData);
          setTimeout(() => setShowPopup(false), 8000);
        }
        setCount(pendingCount);
        setLast(pendingCount);
      } catch {}
    }
    check();
    const id = setInterval(check, 5000); // Check every 5 seconds (real-time)
    return () => clearInterval(id);
  }, [last]);

  return (
    <>
      {/* Popup notification when new loan arrives */}
      {showPopup && newApp && (
        <div className="fixed bottom-6 right-6 z-[90] animate-[slideIn_0.5s_ease] rounded-2xl border-2 border-red-600 bg-black p-5 text-white shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-red-600 text-2xl">🔔</div>
            <div>
              <p className="font-black">New Loan Request!</p>
              <p className="text-sm text-neutral-300">
                #{newApp.id} from {newApp.customerName}
              </p>
              <p className="text-xs text-neutral-500">
                {newApp.loanAmount?.toLocaleString("en-US")} XAF • {newApp.purpose}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-neutral-400">Customer just submitted — AfriInsight AI ready to analyze</p>
          <style>{`@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        </div>
      )}

      {/* Bell badge */}
      {count > 0 ? (
        <span className="flex h-6 w-6 animate-bounce items-center justify-center rounded-full bg-red-600 text-xs font-black text-white shadow-lg shadow-red-600/50">
          {count}
        </span>
      ) : null}
    </>
  );
}
