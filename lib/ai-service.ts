/**
 * Barrel for AI types + browser-safe clients.
 *
 * - Types: `@/lib/ai/contracts`
 * - Server OpenAI + mocks: `@/lib/ai/openai-server`, `@/lib/ai/mock`
 * - API routes: `app/api/ai/*`
 *
 * Put `OPENAI_API_KEY` in `.env.local` (never in client code).
 */

export type {
  AdCopyVariant,
  CopyLength,
  RelatedTrend,
  TrendAnalysisResult,
  TrendPoint,
  TrendRange,
} from "@/lib/ai/contracts";

export {
  generateAdCopies,
  generateTrendAnalysis,
  getRealTimeSuggestions,
  refineAdCopy,
  regenerateSingleCopyVariant,
} from "@/lib/ai/client";
