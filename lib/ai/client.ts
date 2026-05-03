"use client";

import type {
  AdCopyVariant,
  CopyLength,
  TrendAnalysisResult,
} from "@/lib/ai/contracts";
import type { TrendRange } from "@/lib/types";

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return res.json() as Promise<T>;
}

/** Calls `/api/ai/*` — OpenAI runs on the server when `OPENAI_API_KEY` is set. */
export async function generateTrendAnalysis(
  keyword: string,
  range: TrendRange = "30d",
  signal?: AbortSignal,
): Promise<TrendAnalysisResult> {
  const res = await fetch("/api/ai/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword, range }),
    signal,
  });
  return parseJson<TrendAnalysisResult>(res);
}

export async function getRealTimeSuggestions(query: string): Promise<string[]> {
  const q = query.trim();
  if (!q) return [];
  const res = await fetch(`/api/ai/suggestions?q=${encodeURIComponent(q)}`);
  return parseJson<string[]>(res);
}

export async function generateAdCopies(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength = "medium",
): Promise<AdCopyVariant[]> {
  const res = await fetch("/api/ai/copies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword, tone, platform, length }),
  });
  return parseJson<AdCopyVariant[]>(res);
}

export async function regenerateSingleCopyVariant(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength,
  slot: number,
  previousId: string,
): Promise<AdCopyVariant> {
  const res = await fetch("/api/ai/regenerate-variant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyword, tone, platform, length, slot, previousId }),
  });
  return parseJson<AdCopyVariant>(res);
}

export async function refineAdCopy(text: string, instruction: string): Promise<string> {
  const res = await fetch("/api/ai/refine", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, instruction }),
  });
  return parseJson<{ text: string }>(res).then((r) => r.text);
}

export type { AdCopyVariant, CopyLength, TrendAnalysisResult } from "@/lib/ai/contracts";
