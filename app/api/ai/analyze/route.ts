import { NextResponse } from "next/server";
import { analyzeRequestSchema, coerceTrendRange } from "@/lib/ai/schemas";
import { runTrendAnalysisModel } from "@/lib/ai/openai-server";

/** Fresh env + body each request (deploy-friendly; avoids stale caching). */
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = analyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const range = coerceTrendRange(parsed.data.range, "30d");
  const result = await runTrendAnalysisModel(parsed.data.keyword, range);
  return NextResponse.json(result);
}
