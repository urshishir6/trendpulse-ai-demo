import { NextResponse } from "next/server";
import { suggestionsQuerySchema } from "@/lib/ai/schemas";
import { runSuggestionsModel } from "@/lib/ai/openai-server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const parsed = suggestionsQuerySchema.safeParse({ q: searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return NextResponse.json([], { status: 200 });
  }
  const suggestions = await runSuggestionsModel(parsed.data.q);
  return NextResponse.json(suggestions);
}
