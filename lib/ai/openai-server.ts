import OpenAI from "openai";
import type { AdCopyVariant, CopyLength, TrendAnalysisResult } from "@/lib/ai/contracts";
import type { TrendRange } from "@/lib/types";
import {
  generateAdCopiesMock,
  generateTrendAnalysisMock,
  getRealTimeSuggestionsMock,
  refineAdCopyMock,
  regenerateSingleCopyVariantMock,
} from "@/lib/ai/mock";
import {
  adCopiesResponseSchema,
  adCopyVariantGeneratedSchema,
  refineResponseSchema,
  suggestionsResponseSchema,
  trendAnalysisResultSchema,
} from "@/lib/ai/schemas";

const model = process.env.OPENAI_MODEL ?? "gpt-4o";
const miniModel = process.env.OPENAI_SUGGESTIONS_MODEL ?? "gpt-4o-mini";
/** Copy / refine / regenerate — defaults to main model; set to gpt-4o-mini to save cost */
const copyModel = process.env.OPENAI_COPY_MODEL ?? model;

function newCopyId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return `copy-${crypto.randomUUID()}`;
  return `copy-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function enforceCopyLength(text: string, length: CopyLength): string {
  const t = text.trim();
  if (length === "short") return t.length > 120 ? `${t.slice(0, 117)}…` : t;
  if (length === "long") return t.length < 180 ? `${t} Layer in proof or a crisp CTA.` : t;
  return t;
}

function clampScore(n: number): number {
  if (Number.isNaN(n)) return 80;
  return Math.min(100, Math.max(60, Math.round(n)));
}

function chartPointsCount(range: TrendRange): number {
  if (range === "7d") return 7;
  if (range === "30d") return 30;
  return 90;
}

function trendAnalysisUserPrompt(keyword: string, range: TrendRange): string {
  const n = chartPointsCount(range);
  return `Topic / hashtag / keyword: "${keyword}"

Time window selector from UI: "${range}" (${n} data points required).

Return ONE JSON object (no markdown) with exactly this shape:
{
  "keyword": string,
  "range": "${range}",
  "graphData": [ {"date": string, "value": number}, ... exactly ${n} entries ],
  "sentiment": { "positive": number, "neutral": number, "negative": number } integers summing to 100,
  "demographics": {
    "ageGroups": [ {"label": "18–24"|"25–34"|"35–44"|"45+", "value": number}, ... 4 rows, values are rough audience shares ],
    "locations": [ {"label": string (country/region), "value": number}, ... 5 rows ]
  },
  "insight": string (2-4 sentences: why interest is rising or fading; narrative hooks),
  "relatedTrends": [
    { "term": string, "sparkline": [ {"date": string, "value": number}, ... exactly 8 ], "deltaPct": number },
    ... exactly 5 objects
  ]
}

Notes:
- graphData values should be 0–100 style relative volume / interest index (smooth curve plausible for social discourse).
- sparkline dates may be "0".."7"; deltaPct is approximate uplift % for that adjacent phrase.

Fill realistic illustrative analytics — you do NOT have live API access; label assumptions clearly in tone ("estimated pattern").
}`;
}

export async function runTrendAnalysisModel(keyword: string, range: TrendRange): Promise<TrendAnalysisResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return generateTrendAnalysisMock(keyword, range);

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are Trendpulse AI. Respond with ONLY valid JSON matching the user's schema. No prose outside JSON.",
        },
        { role: "user", content: trendAnalysisUserPrompt(keyword.trim(), range) },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    const json = JSON.parse(raw ?? "{}") as unknown;
    const parsed = trendAnalysisResultSchema.parse(json);

    return {
      ...parsed,
      keyword: keyword.trim() || parsed.keyword,
      range,
    };
  } catch {
    return generateTrendAnalysisMock(keyword, range);
  }
}

export async function runSuggestionsModel(query: string): Promise<string[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  const q = query.trim();
  if (!q) return [];
  if (!apiKey) return getRealTimeSuggestionsMock(q);

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: miniModel,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'Return JSON {"suggestions": string[]} with up to 8 short autocomplete candidates for social trend research (topics, hashtags). No duplicates.',
        },
        { role: "user", content: `Partial query: ${q}` },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    const json = JSON.parse(raw ?? "{}") as unknown;
    const parsed = suggestionsResponseSchema.parse(json);
    return parsed.suggestions.slice(0, 8);
  } catch {
    return getRealTimeSuggestionsMock(q);
  }
}

function copiesUserPrompt(keyword: string, tone: string, platform: string, length: CopyLength): string {
  const topic = keyword.trim() || "the topic";
  const lengthGuide =
    length === "short"
      ? "Each variant: max ~120 characters, one punchy sentence."
      : length === "long"
        ? "Each variant: 2–4 sentences; include a subtle CTA or proof cue."
        : "Each variant: 1–2 sentences, tight and scroll-stopping.";

  return `Write social post copy for:
- Topic / keyword: "${topic}"
- Platform: ${platform}
- Tone: ${tone}

${lengthGuide}

Return JSON exactly:
{ "variants": [ { "text": string, "hashtags": string[] (3–6 items, include 1–2 topic tags without spam), "score": number (60–100 predicted engagement heuristic) }, ... ] }

Produce exactly 5 distinct variants (different angles: curiosity, authority, social proof, urgency-lite, contrarian). No markdown, JSON only.`;
}

export async function runAdCopiesModel(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength,
): Promise<AdCopyVariant[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return generateAdCopiesMock(keyword, tone, platform, length);

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: copyModel,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You write high-performing organic social copy. Output ONLY valid JSON; no commentary.",
        },
        { role: "user", content: copiesUserPrompt(keyword, tone, platform, length) },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    const json = JSON.parse(raw ?? "{}") as unknown;
    const parsed = adCopiesResponseSchema.parse(json);

    return parsed.variants.slice(0, 5).map((v) => ({
      id: newCopyId(),
      text: enforceCopyLength(v.text, length),
      hashtags: v.hashtags.slice(0, 8),
      score: clampScore(v.score),
    }));
  } catch {
    return generateAdCopiesMock(keyword, tone, platform, length);
  }
}

export async function runRefineModel(text: string, instruction: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return refineAdCopyMock(text, instruction);

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: copyModel,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'Rewrite marketing copy per instructions. Return JSON { "text": string } only — the full replacement copy, not a diff.',
        },
        {
          role: "user",
          content: `Instruction: ${instruction}\n\nOriginal copy:\n"""${text}"""`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    const json = JSON.parse(raw ?? "{}") as unknown;
    const parsed = refineResponseSchema.parse(json);
    return parsed.text.trim();
  } catch {
    return refineAdCopyMock(text, instruction);
  }
}

function regenerateUserPrompt(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength,
  slot: number,
): string {
  const topic = keyword.trim() || "the topic";
  const angle =
    [
      "contrarian opener",
      "story-first hook",
      "data-forward credibility",
      "community shout-out vibe",
      "founder authenticity",
    ][slot % 5] ?? "fresh hook";

  const lengthGuide =
    length === "short"
      ? "Max ~120 characters."
      : length === "long"
        ? "2–4 sentences + soft CTA."
        : "1–2 sentences.";

  return `Write ONE new ${platform} post variant about "${topic}".
Tone: ${tone}. Creative angle emphasis: ${angle}.
${lengthGuide}

Return JSON:
{ "text": string, "hashtags": string[] (3–6), "score": number (60–100) }
JSON only.`;
}

export async function runRegenerateVariantModel(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength,
  slot: number,
  previousId: string,
): Promise<AdCopyVariant> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return regenerateSingleCopyVariantMock(keyword, tone, platform, length, slot, previousId);
  }

  try {
    const openai = new OpenAI({ apiKey });
    const completion = await openai.chat.completions.create({
      model: copyModel,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You write scroll-stopping social copy. Output ONLY valid JSON for one variant.",
        },
        { role: "user", content: regenerateUserPrompt(keyword, tone, platform, length, slot) },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    const json = JSON.parse(raw ?? "{}") as unknown;
    const parsed = adCopyVariantGeneratedSchema.parse(json);

    return {
      id: previousId,
      text: enforceCopyLength(parsed.text, length),
      hashtags: parsed.hashtags.slice(0, 8),
      score: clampScore(parsed.score),
    };
  } catch {
    return regenerateSingleCopyVariantMock(keyword, tone, platform, length, slot, previousId);
  }
}
