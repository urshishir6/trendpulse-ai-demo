"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Loader2, RefreshCw, Copy as CopyIcon, CalendarPlus, Laugh } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAIStatus } from "@/components/layout/AIStatusContext";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlowingButton } from "@/components/ui/GlowingButton";
import {
  generateAdCopies,
  refineAdCopy,
  regenerateSingleCopyVariant,
  type AdCopyVariant,
  type CopyLength,
} from "@/lib/ai-service";
import { useCalendarStore } from "@/store/calendar-store";
import { useWorkspaceStore } from "@/store/workspace-store";

const platforms = ["Instagram", "Twitter/X", "LinkedIn", "TikTok"] as const;
const tones = ["Professional", "Funny", "Urgent", "Inspirational"] as const;

const lengthLabels: { id: CopyLength; label: string }[] = [
  { id: "short", label: "Short" },
  { id: "medium", label: "Medium" },
  { id: "long", label: "Long" },
];

export function CopyGeneratorClient() {
  const lastKw = useWorkspaceStore((s) => s.lastAnalyzedKeyword);
  const [keyword, setKeyword] = useState("");
  const [platform, setPlatform] = useState<(typeof platforms)[number]>("Instagram");
  const [tone, setTone] = useState<(typeof tones)[number]>("Professional");
  const [length, setLength] = useState<CopyLength>("medium");
  const [variants, setVariants] = useState<AdCopyVariant[]>([]);
  const [loading, setLoading] = useState(false);
  const [refiningId, setRefiningId] = useState<string | null>(null);
  const { setProcessing } = useAIStatus();
  const addSavedDraft = useCalendarStore((s) => s.addSavedDraft);

  useEffect(() => {
    if (lastKw) setKeyword(lastKw);
  }, [lastKw]);

  const sliderPct = useMemo(() => {
    const idx = lengthLabels.findIndex((l) => l.id === length);
    return (Math.max(0, idx) / (lengthLabels.length - 1)) * 100;
  }, [length]);

  async function handleGenerate() {
    setLoading(true);
    setProcessing(true);
    try {
      const rows = await generateAdCopies(keyword, tone, platform, length);
      setVariants(rows);
    } finally {
      setLoading(false);
      setProcessing(false);
    }
  }

  async function handleRegenerateCard(id: string, slot: number) {
    setRefiningId(id);
    setProcessing(true);
    try {
      const next = await regenerateSingleCopyVariant(keyword, tone, platform, length, slot, id);
      setVariants((prev) => prev.map((v) => (v.id === id ? next : v)));
    } finally {
      setRefiningId(null);
      setProcessing(false);
    }
  }

  async function handleRefine(id: string, text: string) {
    setRefiningId(id);
    setProcessing(true);
    try {
      const next = await refineAdCopy(text, "Make it funnier");
      setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, text: next } : v)));
    } finally {
      setRefiningId(null);
      setProcessing(false);
    }
  }

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
        <GlassCard className="p-6 md:p-8">
          <h1 className="text-2xl font-bold text-slate-900">AI copy generator</h1>
          <p className="mt-2 text-sm text-slate-600">
            Tune platform and tone — outputs are mocked with GPT-shaped latency.
          </p>

          <div className="mt-8 space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Trend keyword</label>
              <AnimatedInput
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. AI agents, sustainable tech..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Platform</label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as (typeof platforms)[number])}
                  className="w-full rounded-xl border border-white/50 bg-white/60 px-3 py-3 text-sm text-slate-800 shadow-inner outline-none backdrop-blur-md focus:border-[#2563eb]/50 focus:ring-2 focus:ring-[#7c3aed]/20"
                >
                  {platforms.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value as (typeof tones)[number])}
                  className="w-full rounded-xl border border-white/50 bg-white/60 px-3 py-3 text-sm text-slate-800 shadow-inner outline-none backdrop-blur-md focus:border-[#2563eb]/50 focus:ring-2 focus:ring-[#7c3aed]/20"
                >
                  {tones.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700">Length</label>
                <span className="text-xs font-semibold uppercase tracking-wide text-[#2563eb]">
                  {lengthLabels.find((l) => l.id === length)?.label}
                </span>
              </div>
              <div className="relative pt-1">
                <div className="h-2 rounded-full bg-white/50 shadow-inner">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#7c3aed]"
                    animate={{ width: `${sliderPct}%` }}
                    transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={1}
                  value={lengthLabels.findIndex((l) => l.id === length)}
                  onChange={(e) => setLength(lengthLabels[Number(e.target.value)].id)}
                  className="absolute inset-0 z-10 h-8 w-full cursor-pointer opacity-0"
                  aria-valuetext={length}
                />
              </div>
              <div className="flex justify-between text-[11px] font-medium text-slate-400">
                {lengthLabels.map((l) => (
                  <span key={l.id}>{l.label}</span>
                ))}
              </div>
            </div>

            <GlowingButton
              type="button"
              disabled={loading || !keyword.trim()}
              className="w-full py-3"
              onClick={() => void handleGenerate()}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Generating…
                </span>
              ) : (
                "Generate copies"
              )}
            </GlowingButton>
          </div>
        </GlassCard>
      </motion.div>

      <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
        <GlassCard className="min-h-[520px] p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Variants</h2>
              <p className="text-sm text-slate-500">Glass cards with quick actions.</p>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {variants.length === 0 ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-dashed border-white/50 bg-white/35 px-4 py-10 text-center text-sm text-slate-500 backdrop-blur-sm"
              >
                Generated copy variants appear here. Tune inputs and generate.
              </motion.p>
            ) : (
              <motion.ul key="list" className="space-y-4">
                {variants.map((v, i) => (
                  <motion.li
                    key={v.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <GlassCard className="border-white/50 p-4 shadow-md">
                      <p className="text-sm leading-relaxed text-slate-800">{v.text}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-white/55 px-2 py-0.5 font-semibold text-slate-600 backdrop-blur-sm">
                          {v.text.length} chars
                        </span>
                        <span className="rounded-full bg-[#2563eb]/10 px-2 py-0.5 font-semibold text-[#2563eb]">
                          Score {v.score}
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/55 bg-white/55 px-3 py-1.5 text-xs font-semibold text-slate-700 backdrop-blur-md"
                          onClick={() => void copyText(v.text)}
                        >
                          <CopyIcon className="h-3.5 w-3.5" /> Copy
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/55 bg-white/55 px-3 py-1.5 text-xs font-semibold text-slate-700 backdrop-blur-md disabled:opacity-50"
                          disabled={refiningId === v.id || loading}
                          onClick={() => void handleRegenerateCard(v.id, i)}
                        >
                          <RefreshCw className="h-3.5 w-3.5" /> Regenerate
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/55 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#2563eb] backdrop-blur-md"
                          onClick={() => addSavedDraft(v.text)}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" /> Save to calendar
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#7c3aed]/25 bg-[#7c3aed]/10 px-3 py-1.5 text-xs font-semibold text-[#6d28d9] backdrop-blur-md disabled:opacity-50"
                          disabled={refiningId === v.id}
                          onClick={() => void handleRefine(v.id, v.text)}
                        >
                          {refiningId === v.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Laugh className="h-3.5 w-3.5" />
                          )}
                          Make it funnier
                        </motion.button>
                      </div>
                    </GlassCard>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          {variants.length > 0 ? (
            <div className="mt-8">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Hashtag suggestions
              </p>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set(variants.flatMap((v) => v.hashtags)))
                  .slice(0, 10)
                  .map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/50 bg-white/55 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur-md"
                    >
                      {tag}
                    </span>
                  ))}
              </div>
            </div>
          ) : null}
        </GlassCard>
      </motion.div>
    </div>
  );
}
