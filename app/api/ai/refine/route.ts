import { NextResponse } from "next/server";
import { runRefineModel } from "@/lib/ai/openai-server";
import { refineRequestSchema } from "@/lib/ai/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = refineRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const text = await runRefineModel(parsed.data.text, parsed.data.instruction);
  return NextResponse.json({ text });
}
