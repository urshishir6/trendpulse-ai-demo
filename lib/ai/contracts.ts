import type { TrendPoint, TrendRange } from "@/lib/types";

export type { TrendPoint, TrendRange };

export type RelatedTrend = {
  term: string;
  sparkline: TrendPoint[];
  deltaPct: number;
};

export type TrendAnalysisResult = {
  keyword: string;
  range: TrendRange;
  graphData: TrendPoint[];
  sentiment: { positive: number; neutral: number; negative: number };
  demographics: {
    ageGroups: { label: string; value: number }[];
    locations: { label: string; value: number }[];
  };
  insight: string;
  relatedTrends: RelatedTrend[];
};

export type AdCopyVariant = {
  id: string;
  text: string;
  hashtags: string[];
  score: number;
};

export type CopyLength = "short" | "medium" | "long";
