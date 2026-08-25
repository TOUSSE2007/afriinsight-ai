import fs from "node:fs";
import path from "node:path";
export const dynamic = "force-dynamic";
export async function GET() {
  const fp = path.join(process.cwd(), "public", "AfriInsight-AI-COMPLETE.zip");
  if (!fs.existsSync(fp)) return new Response("Complete package not found", { status: 404 });
  const stream = fs.createReadStream(fp);
  return new Response(stream as any, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="AfriInsight-AI-COMPLETE-TOUSSE-TCHINDA-ERWOAN.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
