import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { NavBar } from "@/components/NavBar";
import { getCurrentUser } from "@/lib/auth";
import { I18nProvider } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "AfriInsight AI — AI Banking Platform powered by Afriland First Bank",
  description: "AI-powered loan approval and fraud detection platform.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body className="bg-white text-neutral-900 antialiased">
        <I18nProvider>
          <NavBar user={user ? { fullName: user.fullName, role: user.role } : null} />
          <main className="min-h-[70vh]">{children}</main>
          <footer className="border-t border-neutral-200 bg-black text-neutral-300">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
              <p>
                <span className="font-bold text-white">AfriInsight</span>
                <span className="text-red-500"> AI</span> — AI Banking Platform powered by Afriland First Bank
              </p>
              <p className="text-neutral-500">© {new Date().getFullYear()} Afriland First Bank. Internal prototype.</p>
            </div>
          </footer>
        </I18nProvider>
      </body>
    </html>
  );
}
