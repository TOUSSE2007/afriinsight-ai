"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { NotificationBell } from "./NotificationBell";
import { useI18n } from "@/lib/i18n";

export function NavBar({ user }: { user: { fullName: string; role: string } | null }) {
  const router = useRouter();
  const { lang, setLang, t } = useI18n();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-800 bg-black/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white p-1 shadow-lg shadow-red-900/20">
            <Image src="/images/afriland-logo.svg" alt="Afriland First Bank" width={56} height={56} className="h-12 w-12 object-contain" />
          </div>
          <span className="text-xl font-black tracking-tight text-white">
            AfriInsight<span className="text-red-500"> AI</span>
            <span className="ml-2 hidden text-xs font-normal text-neutral-400 md:inline">x Afriland First Bank</span>
          </span>
        </Link>
        <div className="hidden items-center gap-5 text-sm font-medium text-neutral-300 md:flex">
          <Link href="/" className="hover:text-red-500">{t("home")}</Link>
          <Link href="/#technology" className="hover:text-red-500">{t("technology")}</Link>
          <Link href="/apply" className="hover:text-red-500">{t("apply")}</Link>
          {user?.role === "officer" && (
            <>
              <Link href="/officer" className="flex items-center gap-2 hover:text-red-500">
                {t("officer")} <NotificationBell />
              </Link>
              <Link href="/officer/fraud" className="hover:text-red-500">{t("fraud")}</Link>
              <Link href="/officer/analytics" className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700">
                {t("analytics")} 📊
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === "en" ? "fr" : "en")}
            className="rounded-full border border-neutral-700 px-3 py-1 text-xs font-bold text-white hover:border-red-600"
            title="Toggle French/English"
          >
            {lang === "en" ? "FR" : "EN"}
          </button>
          {user ? (
            <>
              <span className="hidden text-sm text-neutral-400 sm:block">
                {user.fullName} · <span className="text-red-500">{user.role}</span>
              </span>
              <button onClick={logout} className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-semibold text-white hover:border-red-600">
                {t("logout")}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-semibold text-white hover:border-red-600">{t("login")}</Link>
              <Link href="/register" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">{t("register")}</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
