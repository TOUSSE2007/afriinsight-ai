import fs from "node:fs";
import path from "node:path";

export const dynamic = "force-dynamic";

export async function GET() {
  const fp = path.join(process.cwd(), "public", "afriinsight-ai.zip");
  if (!fs.existsSync(fp)) {
    return new Response("ZIP not found. Run build to regenerate.", { status: 404 });
  }
  const stream = fs.createReadStream(fp);
  // @ts-ignore - Node stream to web
  return new Response(stream as any, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="afriinsight-ai.zip"`,
      "Cache-Control": "no-store",
    },
  });
}
