import { NextResponse } from "next/server";
import { runRegenerateVariantModel } from "@/lib/ai/openai-server";
import { regenerateVariantRequestSchema } from "@/lib/ai/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = regenerateVariantRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const v = parsed.data;
  const variant = await runRegenerateVariantModel(
    v.keyword,
    v.tone,
    v.platform,
    v.length,
    v.slot,
    v.previousId,
  );
  return NextResponse.json(variant);
}
