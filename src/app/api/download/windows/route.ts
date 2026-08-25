import fs from "node:fs";
import path from "node:path";
export const dynamic = "force-dynamic";
export async function GET() {
  const fp = path.join(process.cwd(), "public", "afriinsight-ai-WINDOWS.zip");
  if (!fs.existsSync(fp)) return new Response("Not found", { status: 404 });
  const stream = fs.createReadStream(fp);
  return new Response(stream as any, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="afriinsight-ai-WINDOWS.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
