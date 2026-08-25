import fs from "node:fs";
import path from "node:path";
export const dynamic = "force-dynamic";
export async function GET() {
  const fp = path.join(process.cwd(), "public", "AfriInsight-AI-Presentation.pptx");
  if (!fs.existsSync(fp)) return new Response("Presentation not found, run python scripts/generate_ppt.py", { status: 404 });
  const stream = fs.createReadStream(fp);
  return new Response(stream as any, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="AfriInsight-AI-Presentation.pptx"`,
      "Cache-Control": "no-store",
    },
  });
}
