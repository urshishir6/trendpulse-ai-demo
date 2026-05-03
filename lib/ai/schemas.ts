import { z } from "zod";
import type { TrendRange } from "@/lib/types";

export const trendRangeSchema = z.enum(["7d", "30d", "90d"]);

const trendPointSchema = z.object({
  date: z.string(),
  value: z.number(),
});

const relatedTrendSchema = z.object({
  term: z.string(),
  sparkline: z.array(trendPointSchema),
  deltaPct: z.number(),
});

export const trendAnalysisResultSchema = z.object({
  keyword: z.string(),
  range: trendRangeSchema,
  graphData: z.array(trendPointSchema),
  sentiment: z.object({
    positive: z.number(),
    neutral: z.number(),
    negative: z.number(),
  }),
  demographics: z.object({
    ageGroups: z.array(z.object({ label: z.string(), value: z.number() })),
    locations: z.array(z.object({ label: z.string(), value: z.number() })),
  }),
  insight: z.string(),
  relatedTrends: z.array(relatedTrendSchema),
});

export const analyzeRequestSchema = z.object({
  keyword: z
    .string()
    .max(200)
    .transform((s) => s.trim())
    .pipe(z.string().min(1)),
  range: trendRangeSchema.optional(),
});

export const suggestionsQuerySchema = z.object({
  q: z
    .string()
    .max(200)
    .transform((s) => s.trim())
    .pipe(z.string().min(1)),
});

export const suggestionsResponseSchema = z.object({
  suggestions: z.array(z.string()),
});

export const copiesRequestSchema = z.object({
  keyword: z.string().max(200).transform((s) => s.trim()),
  tone: z.string().max(80).transform((s) => s.trim()).pipe(z.string().min(1)),
  platform: z.string().max(80).transform((s) => s.trim()).pipe(z.string().min(1)),
  length: z.enum(["short", "medium", "long"]).optional(),
});

export const adCopyVariantGeneratedSchema = z.object({
  text: z.string(),
  hashtags: z.array(z.string()),
  score: z.number(),
});

export const adCopiesResponseSchema = z.object({
  variants: z.array(adCopyVariantGeneratedSchema).min(3).max(8),
});

export const refineResponseSchema = z.object({
  text: z.string(),
});

export const refineRequestSchema = z.object({
  text: z.string().max(8000).transform((s) => s.trim()).pipe(z.string().min(1)),
  instruction: z.string().max(500).transform((s) => s.trim()).pipe(z.string().min(1)),
});

export const regenerateVariantRequestSchema = z.object({
  keyword: z.string().max(200),
  tone: z.string().max(80),
  platform: z.string().max(80),
  length: z.enum(["short", "medium", "long"]),
  slot: z.number().int().min(0).max(10),
  previousId: z.string().max(120),
});

export function coerceTrendRange(value: unknown, fallback: TrendRange): TrendRange {
  const r = trendRangeSchema.safeParse(value);
  return r.success ? r.data : fallback;
}
