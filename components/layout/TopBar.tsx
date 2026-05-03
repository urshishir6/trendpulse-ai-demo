"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAIStatus } from "@/components/layout/AIStatusContext";
import { getRealTimeSuggestions } from "@/lib/ai-service";

export function TopBar() {
  const { isProcessing } = useAIStatus();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = window.setTimeout(() => {
      getRealTimeSuggestions(query)
        .then(setSuggestions)
        .finally(() => setLoading(false));
    }, 240);
    return () => window.clearTimeout(t);
  }, [query]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-30 px-4 pb-4 pt-4 md:px-0 md:pt-6"
    >
      <GlassCard className="flex flex-wrap items-center gap-4 px-4 py-3 md:flex-nowrap md:px-5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <AnimatedInput
            type="search"
            placeholder="Search trends, hashtags, campaigns..."
            className="pl-10"
            aria-label="Global search"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 160)}
            aria-expanded={open && query.trim().length > 0}
          />
          <AnimatePresence>
            {open && query.trim() ? (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute left-0 right-0 top-[calc(100%+10px)] z-20 max-h-56 overflow-hidden rounded-2xl border border-white/45 bg-white/85 shadow-xl backdrop-blur-xl"
              >
                <div className="flex items-center gap-2 border-b border-white/50 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Autocomplete
                    </>
                  ) : (
                    "Jump to analyze"
                  )}
                </div>
                <ul className="max-h-44 overflow-y-auto py-1">
                  {suggestions.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        className="flex w-full px-4 py-2 text-left text-sm text-slate-800 hover:bg-white/70"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          router.push(`/analyze?q=${encodeURIComponent(s)}`);
                          setQuery("");
                          setOpen(false);
                        }}
                      >
                        {s}
                      </button>
                    </li>
                  ))}
                  {!loading && suggestions.length === 0 ? (
                    <li className="px-4 py-3 text-sm text-slate-500">Keep typing…</li>
                  ) : null}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-4 md:ml-auto">
          <div
            className="flex items-center gap-2 rounded-full border border-white/50 bg-white/55 px-3 py-1.5 text-xs font-medium text-slate-600 backdrop-blur-md"
            role="status"
            aria-live="polite"
          >
            <span className="relative flex h-2 w-2">
              {isProcessing ? (
                <>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2563eb] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2563eb]" />
                </>
              ) : (
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
              )}
            </span>
            {isProcessing ? "Live AI processing…" : "Live AI ready"}
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="relative h-10 w-10 overflow-hidden rounded-full border border-white/50 bg-white/70 shadow-md backdrop-blur-md"
            aria-label="Profile menu"
          >
            <Image
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Trendpulse"
              alt=""
              width={40}
              height={40}
              className="h-full w-full object-cover"
              unoptimized
            />
          </motion.button>
        </div>
      </GlassCard>
    </motion.header>
  );
}
