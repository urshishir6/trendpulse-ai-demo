import { NextResponse } from "next/server";
import { runAdCopiesModel } from "@/lib/ai/openai-server";
import { copiesRequestSchema } from "@/lib/ai/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = copiesRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { keyword, tone, platform, length } = parsed.data;
  const variants = await runAdCopiesModel(keyword, tone, platform, length ?? "medium");
  return NextResponse.json(variants);
}
