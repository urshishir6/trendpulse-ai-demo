"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Radio, Search, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TrendAreaChart } from "@/components/charts/TrendAreaChart";
import { DemographicBar } from "@/components/charts/DemographicBar";
import { MiniSparkline } from "@/components/charts/MiniSparkline";
import { SentimentDonut } from "@/components/charts/SentimentDonut";
import { useAIStatus } from "@/components/layout/AIStatusContext";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlowingButton } from "@/components/ui/GlowingButton";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  generateTrendAnalysis,
  getRealTimeSuggestions,
  type TrendAnalysisResult,
} from "@/lib/ai-service";
import type { TrendRange } from "@/lib/types";
import { useWorkspaceStore } from "@/store/workspace-store";

export function AnalyzeTrendClient() {
  const router = useRouter();
  const params = useSearchParams();
  const qParam = params.get("q") ?? "";
  const [query, setQuery] = useState(qParam);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const [range, setRange] = useState<TrendRange>("30d");
  const [result, setResult] = useState<TrendAnalysisResult | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  /** Debounce pending before a live request fires */
  const [livePending, setLivePending] = useState(false);
  /** Live mode: auto-run analysis while typing (debounced). Off = URL / Run button only. */
  const [liveRealtime, setLiveRealtime] = useState(true);
  const requestSeq = useRef(0);
  const analysisCtrlRef = useRef<AbortController | null>(null);
  const { setProcessing } = useAIStatus();
  const setLastAnalyzedKeyword = useWorkspaceStore((s) => s.setLastAnalyzedKeyword);

  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      setLoadingSuggest(false);
      return;
    }
    setLoadingSuggest(true);
    const t = window.setTimeout(() => {
      getRealTimeSuggestions(query)
        .then(setSuggestions)
        .finally(() => setLoadingSuggest(false));
    }, 220);
    return () => window.clearTimeout(t);
  }, [query]);

  const runAnalysis = useCallback(
    async (keyword: string, r: TrendRange) => {
      const k = keyword.trim();
      if (k.length < 3) return;
      analysisCtrlRef.current?.abort();
      const ctrl = new AbortController();
      analysisCtrlRef.current = ctrl;
      const seq = ++requestSeq.current;
      setLoadingAnalysis(true);
      setProcessing(true);
      setLastAnalyzedKeyword(k);
      try {
        const data = await generateTrendAnalysis(k, r, ctrl.signal);
        if (seq !== requestSeq.current) return;
        setResult(data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (seq === requestSeq.current) setResult(null);
      } finally {
        if (seq === requestSeq.current) {
          setLoadingAnalysis(false);
          setProcessing(false);
        }
      }
    },
    [setLastAnalyzedKeyword, setProcessing],
  );

  /** Deep links & TopBar search when live refresh is off */
  useEffect(() => {
    if (liveRealtime) return;
    const q = qParam.trim();
    if (q.length < 3) return;
    void runAnalysis(q, range);
  }, [qParam, range, liveRealtime, runAnalysis]);

  /** Real-time debounced analysis while typing (and when range changes) */
  useEffect(() => {
    if (!liveRealtime) return;
    const q = query.trim();
    if (q.length < 3) {
      requestSeq.current += 1;
      analysisCtrlRef.current?.abort();
      setLivePending(false);
      setLoadingAnalysis(false);
      setProcessing(false);
      setResult(null);
      return;
    }

    setLivePending(true);
    const t = window.setTimeout(() => {
      setLivePending(false);
      void runAnalysis(q, range);
    }, 380);

    return () => {
      window.clearTimeout(t);
      analysisCtrlRef.current?.abort();
      setLivePending(false);
    };
  }, [query, range, liveRealtime, runAnalysis]);

  const ranges = useMemo(
    () =>
      [
        { id: "7d" as const, label: "7 days" },
        { id: "30d" as const, label: "30 days" },
        { id: "90d" as const, label: "90 days" },
      ] as const,
    [],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <GlassCard className="p-6 md:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                Analyze trend
              </h1>
              <p className="mt-2 max-w-2xl text-slate-600">
                Type a keyword — analysis runs automatically after a short pause (debounced). Uses your OpenAI key
                on the server when configured; otherwise structured mock data.
              </p>
            </div>
            <motion.button
              type="button"
              role="switch"
              aria-checked={liveRealtime}
              whileTap={{ scale: 0.98 }}
              onClick={() => setLiveRealtime((v) => !v)}
              className={`flex shrink-0 items-center gap-2 self-start rounded-xl border px-4 py-2.5 text-xs font-semibold backdrop-blur-md transition-colors ${
                liveRealtime
                  ? "border-[#2563eb]/35 bg-[#2563eb]/10 text-[#1d4ed8]"
                  : "border-white/50 bg-white/45 text-slate-600"
              }`}
            >
              <Radio className={`h-4 w-4 ${liveRealtime ? "text-[#2563eb]" : "text-slate-400"}`} />
              Live trend analysis
              <span
                className={`relative flex h-2 w-2 ${liveRealtime ? "" : "opacity-40"}`}
                aria-hidden
              >
                {liveRealtime && (livePending || loadingAnalysis) ? (
                  <>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563eb] opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563eb]" />
                  </>
                ) : (
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                )}
              </span>
            </motion.button>
          </div>

          {(livePending || loadingAnalysis) && liveRealtime ? (
            <p className="mt-3 flex items-center gap-2 text-xs font-medium text-[#2563eb]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {livePending ? "Listening for pause in typing…" : "Running trend model…"}
            </p>
          ) : null}

          <div className="relative mt-8">
            <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <AnimatedInput
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSuggest(true);
              }}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => window.setTimeout(() => setShowSuggest(false), 160)}
              placeholder="Enter a keyword, hashtag, or topic..."
              className="py-4 pl-12 text-base"
              aria-autocomplete="list"
              aria-expanded={showSuggest && suggestions.length > 0}
            />
            <AnimatePresence>
              {showSuggest && query.trim() ? (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 overflow-hidden rounded-2xl border border-white/45 bg-white/80 shadow-xl backdrop-blur-xl"
                >
                  <div className="flex items-center gap-2 border-b border-white/50 px-4 py-2 text-xs font-medium text-slate-500">
                    {loadingSuggest ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Fetching suggestions…
                      </>
                    ) : (
                      "AI suggestions (live)"
                    )}
                  </div>
                  <ul className="max-h-52 overflow-y-auto py-1">
                    {suggestions.map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          className="flex w-full px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-white/70"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            setQuery(s);
                            router.replace(`/analyze?q=${encodeURIComponent(s)}`);
                          }}
                        >
                          {s}
                        </button>
                      </li>
                    ))}
                    {!loadingSuggest && suggestions.length === 0 ? (
                      <li className="px-4 py-3 text-sm text-slate-500">No suggestions yet.</li>
                    ) : null}
                  </ul>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <GlowingButton
              type="button"
              disabled={loadingAnalysis || query.trim().length < 3}
              onClick={() => {
                const q = query.trim();
                router.replace(`/analyze?q=${encodeURIComponent(q)}`);
                void runAnalysis(q, range);
              }}
            >
              {loadingAnalysis ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
                </span>
              ) : (
                "Run now"
              )}
            </GlowingButton>
            <div className="flex flex-wrap gap-2 rounded-xl border border-white/45 bg-white/45 p-1 backdrop-blur-md">
              {ranges.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    range === r.id
                      ? "bg-white text-[#2563eb] shadow-sm"
                      : "text-slate-600 hover:bg-white/60"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>

        <AnimatePresence mode="wait">
          {loadingAnalysis && !result ? (
            <motion.div
              key="sk"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-6 lg:grid-cols-3"
            >
              <Skeleton className="h-72 lg:col-span-2" />
              <Skeleton className="h-72" />
              <Skeleton className="h-64 lg:col-span-3" />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {result ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className={`space-y-6 ${loadingAnalysis ? "opacity-95" : ""}`}
          >
            {loadingAnalysis ? (
              <p className="flex items-center gap-2 text-xs font-semibold text-[#2563eb]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Refreshing charts for latest keyword…
              </p>
            ) : null}
            <GlassCard className="p-6 md:p-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Volume · {result.range}
                  </p>
                  <p className="text-xl font-bold text-slate-900">&ldquo;{result.keyword}&rdquo;</p>
                </div>
              </div>
              <TrendAreaChart data={result.graphData} height={340} />
            </GlassCard>

            <div className="grid gap-6 lg:grid-cols-3">
              <GlassCard className="p-6 lg:col-span-2">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb]/15 to-[#7c3aed]/15 text-[#2563eb]">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">AI insight</h3>
                    <p className="mt-2 leading-relaxed text-slate-600">{result.insight}</p>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <h3 className="mb-2 text-sm font-semibold text-slate-800">Sentiment</h3>
                <SentimentDonut
                  positive={result.sentiment.positive}
                  neutral={result.sentiment.neutral}
                  negative={result.sentiment.negative}
                  height={200}
                />
                <div className="mt-2 flex justify-between text-xs text-slate-500">
                  <span>Positive {result.sentiment.positive}%</span>
                  <span>Neutral {result.sentiment.neutral}%</span>
                  <span>Negative {result.sentiment.negative}%</span>
                </div>
              </GlassCard>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <GlassCard className="p-6">
                <DemographicBar title="Age groups" data={result.demographics.ageGroups} height={240} />
              </GlassCard>
              <GlassCard className="p-6">
                <DemographicBar title="Top locations" data={result.demographics.locations} height={240} />
              </GlassCard>
            </div>

            <GlassCard className="p-6 md:p-8">
              <h3 className="text-lg font-bold text-slate-900">Related trends</h3>
              <p className="mt-1 text-sm text-slate-500">Keyword-adjacent momentum with mini sparklines.</p>
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {result.relatedTrends.map((t) => (
                  <li key={t.term}>
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/45 bg-white/45 px-4 py-3 backdrop-blur-md">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{t.term}</p>
                        <p className="text-xs font-semibold text-emerald-600">+{t.deltaPct}% pulse</p>
                      </div>
                      <div className="w-28 shrink-0">
                        <MiniSparkline data={t.sparkline} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </motion.div>
        ) : null}
    </div>
  );
}
