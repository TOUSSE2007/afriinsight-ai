import fs from "node:fs";
import path from "node:path";
import Link from "next/link";

export const dynamic = "force-dynamic";

const STEPS: [string, string][] = [
  ["1. Unzip & open", "unzip afriinsight-ai.zip && cd afriinsight-ai && code ."],
  ["2. Install dependencies", "npm install  OR  yarn install"],
  ["3. Configure environment", "cp .env.example .env   # set DATABASE_URL with your postgres password"],
  ["4. Create tables (Windows 18 fix)", "psql -U postgres -d app_db -f init.sql  OR  npx drizzle-kit push --force"],
  ["5. Seed demo accounts", "node scripts/seed.mjs"],
  ["6. Run the app", "yarn dev  # http://localhost:3000"],
];

export default function DownloadPage() {
  let sizeMb = "";
  try {
    const s = fs.statSync(path.join(process.cwd(), "public", "afriinsight-ai-WINDOWS.zip"));
    sizeMb = `${(s.size / 1024 / 1024).toFixed(1)} MB`;
  } catch {
    sizeMb = "";
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-sm font-bold uppercase tracking-widest text-red-600">Internal — For internship only</p>
      <h1 className="mt-2 text-4xl font-black">Download AfriInsight AI (final)</h1>
      <p className="mt-3 max-w-2xl text-neutral-600">
        Professional bank workflow: customer sees only Pending, officer runs AfriInsight AI (loan approval is Model 1),
        fraud detection is separate Model 2. Hydration bug fixed.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a
          href="/api/download/windows"
          className="rounded-xl bg-red-600 px-8 py-4 font-bold text-white shadow-lg shadow-red-900/20 hover:bg-red-700"
        >
          ⬇ Download Windows ZIP {sizeMb && <span className="font-normal opacity-80">({sizeMb})</span>}
        </a>
        <Link href="/" className="rounded-xl border border-neutral-300 px-8 py-4 font-bold hover:border-red-600">
          Back to home
        </Link>
      </div>

      <div className="mt-14 rounded-3xl bg-black p-8 text-white">
        <h2 className="text-xl font-bold">Getting started in VS Code</h2>
        <ol className="mt-6 space-y-5">
          {STEPS.map(([t, cmd]) => (
            <li key={t}>
              <p className="text-sm font-semibold text-neutral-300">{t}</p>
              <pre className="mt-1 overflow-x-auto rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-3 text-sm text-red-400">
                <code>{cmd}</code>
              </pre>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-neutral-400">
          Demo: officer <b className="text-white">officer@afriland.cm</b> / customer
          <b className="text-white"> customer@gmail.com</b> — password <b className="text-white">password123</b>
        </p>
      </div>

      <p className="mt-8 text-xs text-neutral-500">
        Note: Source code download is hidden from main navbar for professional look — only accessible via this direct
        link for internship submission.
      </p>
    </div>
  );
}
