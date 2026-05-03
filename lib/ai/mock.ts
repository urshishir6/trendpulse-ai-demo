import {
  buildRelatedTrendTerms,
  hashKeyword,
  jitterFromKeyword,
  sparklineFromSeed,
} from "@/lib/mock-data";
import type { TrendRange } from "@/lib/types";
import type {
  AdCopyVariant,
  CopyLength,
  RelatedTrend,
  TrendAnalysisResult,
} from "@/lib/ai/contracts";
import type { TrendPoint } from "@/lib/types";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_LATENCY_MS = 1500;

function rangeLength(range: TrendRange): number {
  if (range === "7d") return 7;
  if (range === "30d") return 30;
  return 90;
}

function labelForIndex(i: number, range: TrendRange, keyword: string): string {
  const offset = hashKeyword(keyword) % 5;
  if (range === "7d") return `D${i + 1}`;
  if (range === "30d") return `${((i + offset) % 28) + 1}`;
  return `W${Math.floor(i / 2) + 1}`;
}

export async function generateTrendAnalysisMock(
  keyword: string,
  range: TrendRange = "30d",
): Promise<TrendAnalysisResult> {
  await delay(MOCK_LATENCY_MS);
  const base = keyword.trim() || "general";
  const n = rangeLength(range);
  const graphData: TrendPoint[] = Array.from({ length: n }, (_, i) => ({
    date: labelForIndex(i, range, base),
    value: Math.round(
      35 +
        jitterFromKeyword(`${base}:${range}`, i) * 110 +
        i * (range === "90d" ? 0.35 : range === "30d" ? 0.9 : 2.2),
    ),
  }));

  const relatedTerms = buildRelatedTrendTerms(base).slice(0, 5);
  const relatedTrends: RelatedTrend[] = relatedTerms.map((term, idx) => ({
    term,
    sparkline: sparklineFromSeed(`${base}:${term}`, 8),
    deltaPct: Math.round(6 + (hashKeyword(`${term}:${idx}`) % 28)),
  }));

  return {
    keyword: base,
    range,
    graphData,
    sentiment: (() => {
      const positive = 48 + (hashKeyword(base) % 18);
      const neutral = 22 + (hashKeyword(`${base}:n`) % 18);
      const negative = Math.max(6, 100 - positive - neutral);
      return {
        positive,
        neutral: 100 - positive - negative,
        negative,
      };
    })(),
    demographics: {
      ageGroups: [
        { label: "18–24", value: 22 + (hashKeyword(base + "a") % 15) },
        { label: "25–34", value: 34 + (hashKeyword(base + "b") % 12) },
        { label: "35–44", value: 24 + (hashKeyword(base + "c") % 10) },
        { label: "45+", value: 18 + (hashKeyword(base + "d") % 8) },
      ],
      locations: [
        { label: "United States", value: 38 + (hashKeyword(base + "loc1") % 6) },
        { label: "United Kingdom", value: 14 + (hashKeyword(base + "loc2") % 5) },
        { label: "India", value: 12 + (hashKeyword(base + "loc3") % 5) },
        { label: "Brazil", value: 10 + (hashKeyword(base + "loc4") % 4) },
        { label: "Germany", value: 8 + (hashKeyword(base + "loc5") % 4) },
      ],
    },
    insight: `Momentum around “${base}” is climbing as creators remix formats and brands test bolder hooks. The ${range === "7d" ? "near-term" : range === "30d" ? "monthly" : "quarterly"} curve shows sustained curiosity—especially when adjacent narratives (tools, workflows, culture) cross-feed.`,
    relatedTrends,
  };
}

function clipForLength(text: string, length: CopyLength): string {
  if (length === "short") return text.length > 120 ? `${text.slice(0, 117)}…` : text;
  if (length === "long") return `${text} Add a second beat with proof, social traction, or a crisp CTA.`;
  return text;
}

export async function generateAdCopiesMock(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength = "medium",
): Promise<AdCopyVariant[]> {
  await delay(MOCK_LATENCY_MS);
  const k = keyword.trim() || "your topic";
  const slug = k.replace(/\s+/g, "");
  const templates = [
    `${k} is having a moment — ${tone.toLowerCase()} energy, built for ${platform}.`,
    `Stop scrolling past ${k}. Here’s the angle your audience actually cares about.`,
    `If ${k} matters to your funnel, this ${tone.toLowerCase()} line belongs in your next drop.`,
    `${platform} favors clarity: ${k}, distilled into one irresistible hook.`,
    `Trend check: ${k} + sharp POV = outsized engagement this week.`,
  ];
  return templates.slice(0, 5).map((text, i) => ({
    id: `copy-${hashKeyword(`${k}-${i}-${tone}-${length}`)}`,
    text: clipForLength(text, length),
    hashtags: [`#${slug.slice(0, 28)}`, "#Trendpulse", "#Growth"],
    score: 78 + (hashKeyword(`${k}-${tone}-${i}-${length}`) % 18),
  }));
}

export async function regenerateSingleCopyVariantMock(
  keyword: string,
  tone: string,
  platform: string,
  length: CopyLength,
  slot: number,
  previousId: string,
): Promise<AdCopyVariant> {
  await delay(Math.round(MOCK_LATENCY_MS * 0.65));
  const k = keyword.trim() || "your topic";
  const slug = k.replace(/\s+/g, "");
  const lines = [
    `Fresh angle: ${k} isn’t noise — it’s signal. ${tone} delivery on ${platform}.`,
    `Hot take on ${k}: show the before/after your audience can feel immediately.`,
    `${platform} spotlight: ${k}, framed with ${tone.toLowerCase()} clarity and momentum.`,
    `If you post once about ${k}, make it this ${tone.toLowerCase()} line.`,
    `Breakthrough hook for ${k}: lead with curiosity, land with proof.`,
  ];
  const text = clipForLength(lines[slot % lines.length], length);
  return {
    id: previousId,
    text,
    hashtags: [`#${slug.slice(0, 28)}`, "#Trendpulse", "#BrandVoice"],
    score: 74 + (hashKeyword(`${k}-${tone}-${slot}-regen`) % 22),
  };
}

export async function refineAdCopyMock(text: string, instruction: string): Promise<string> {
  await delay(Math.round(MOCK_LATENCY_MS * 0.55));
  const key = instruction.toLowerCase();
  if (key.includes("funny") || key.includes("funnier")) {
    return `${text} — Punchier twist: lead with a playful jab, then land the proof.`;
  }
  if (key.includes("short") || key.includes("shorter")) {
    const sentence = text.split(/(?<=[.!?])\s+/)[0] ?? text;
    return sentence.length < text.length ? sentence.trim() : `${text.slice(0, 120).trim()}…`;
  }
  if (key.includes("urgent")) {
    return `${text} — Add urgency: limited window + clear CTA in the first line.`;
  }
  return `${text} — Refined (${instruction}).`;
}

export async function getRealTimeSuggestionsMock(query: string): Promise<string[]> {
  await delay(280);
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const pool = [
    `${q} trends`,
    `${q} marketing`,
    `${q} creators`,
    `#${q.replace(/\s+/g, "")}`,
    `${q} benchmark`,
    `${q} viral hooks`,
    `${q} predictions 2026`,
    `${q} brand campaigns`,
  ];
  return pool.filter((s) => s.toLowerCase().includes(q.slice(0, Math.max(1, q.length))));
}
