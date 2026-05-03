import type { TrendPoint } from "@/lib/types";

export function hashKeyword(keyword: string): number {
  let h = 0;
  for (let i = 0; i < keyword.length; i += 1) {
    h = (h << 5) - h + keyword.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function jitterFromKeyword(keyword: string, index: number): number {
  const h = hashKeyword(`${keyword}:${index}`);
  return (h % 37) / 100;
}

export type QuickInsight = {
  title: string;
  summary: string;
  deltaLabel: string;
};

export type ActivityItem = {
  id: string;
  type: "analysis" | "copy";
  title: string;
  subtitle: string;
};

/** Short rolling series for dashboard “volatility” pulse */
export function getMarketVolatilitySeries(seed = "global"): TrendPoint[] {
  return Array.from({ length: 18 }, (_, i) => ({
    date: `W${i + 1}`,
    value: Math.round(
      42 + jitterFromKeyword(`${seed}:vol`, i) * 55 + Math.sin(i / 2.2) * 12,
    ),
  }));
}

export function getQuickInsights(): QuickInsight[] {
  return [
    {
      title: "AI Agents",
      summary: "Workflow automations and agent stacks are dominating founder narratives.",
      deltaLabel: "+40% vs last week",
    },
    {
      title: "Creator Economy",
      summary: "Short-form educational clips are outperforming pure entertainment hooks.",
      deltaLabel: "+18% engagement",
    },
    {
      title: "Commerce Drops",
      summary: "Limited drops paired with transparent supply stories convert colder audiences.",
      deltaLabel: "+9% CTR lift",
    },
  ];
}

export function getRecentActivity(): ActivityItem[] {
  return [
    {
      id: "act-1",
      type: "analysis",
      title: "Analyzed “sustainable tech”",
      subtitle: "Sentiment skewed positive · 12m ago",
    },
    {
      id: "act-2",
      type: "copy",
      title: "Generated LinkedIn variants",
      subtitle: "Tone: Professional · 48m ago",
    },
    {
      id: "act-3",
      type: "analysis",
      title: "Analyzed “#foundermode”",
      subtitle: "Volume spike detected · Yesterday",
    },
  ];
}

export function buildRelatedTrendTerms(keyword: string): string[] {
  const k = keyword.trim().toLowerCase() || "signal";
  const base = [
    `${k} alternatives`,
    `${k} tutorial`,
    `${k} tools`,
    `${k} meme`,
    `${k} predictions`,
  ];
  return base.map((t, i) => (i % 2 === 0 ? t : `${t} 2026`));
}

export function sparklineFromSeed(seed: string, points = 10): TrendPoint[] {
  return Array.from({ length: points }, (_, i) => ({
    date: `${i}`,
    value: Math.round(30 + jitterFromKeyword(seed, i) * 70 + i * 2),
  }));
}

/** Analytics mock — performance series */
export function getAnalyticsPerformanceSeries(): TrendPoint[] {
  return Array.from({ length: 12 }, (_, i) => ({
    date: `Wk ${i + 1}`,
    value: Math.round(1200 + jitterFromKeyword("perf", i) * 800 + i * 140),
  }));
}

export type PlatformMetric = { platform: string; impressions: number; engagement: number };

export function getPlatformComparison(): PlatformMetric[] {
  return [
    { platform: "Instagram", impressions: 18400, engagement: 5.2 },
    { platform: "X", impressions: 14200, engagement: 3.8 },
    { platform: "LinkedIn", impressions: 9800, engagement: 4.6 },
    { platform: "TikTok", impressions: 22600, engagement: 6.1 },
  ];
}
