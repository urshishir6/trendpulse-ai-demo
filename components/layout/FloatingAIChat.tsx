"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { AnimatedInput } from "@/components/ui/AnimatedInput";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAIStatus } from "@/components/layout/AIStatusContext";

export function FloatingAIChat() {
  const [open, setOpen] = useState(false);
  const { pulseOnce } = useAIStatus();

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-[5.5rem] right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#2563eb] to-[#7c3aed] text-white shadow-[0_8px_40px_rgba(37,99,235,0.45)] md:bottom-8 md:right-8"
        whileHover={{
          scale: 1.06,
          boxShadow: "0 12px 48px rgba(124, 58, 237, 0.55)",
        }}
        whileTap={{ scale: 0.95 }}
        aria-label="Open Ask AI chat"
      >
        <MessageCircle className="h-6 w-6" />
      </motion.button>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-[60] flex items-end justify-end bg-slate-900/20 p-4 backdrop-blur-sm md:items-center md:justify-center md:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-ai-title"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <GlassCard className="flex max-h-[min(520px,80vh)] flex-col gap-4 p-5 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563eb]/15 to-[#7c3aed]/15 text-[#2563eb]">
                      <Sparkles className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h2 id="ask-ai-title" className="text-base font-semibold text-slate-900">
                        Ask AI
                      </h2>
                      <p className="text-xs text-slate-500">Quick answers while you work.</p>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08, rotate: 90 }}
                    whileTap={{ scale: 0.92 }}
                    className="rounded-lg p-2 text-slate-500 hover:bg-white/60 hover:text-slate-800"
                    onClick={() => setOpen(false)}
                    aria-label="Close chat"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </div>

                <div className="min-h-[180px] flex-1 overflow-y-auto rounded-xl border border-white/40 bg-white/40 p-3 text-sm text-slate-600 backdrop-blur-sm">
                  <p className="leading-relaxed">
                    Trendpulse will plug into GPT-4o here. For now, ask a question below — we&apos;ll
                    animate processing state so the UI feels live.
                  </p>
                </div>

                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    pulseOnce();
                  }}
                >
                  <AnimatedInput
                    placeholder="What&apos;s moving in my niche?"
                    className="flex-1"
                    aria-label="Ask AI message"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="shrink-0 rounded-xl bg-gradient-to-r from-[#2563eb] to-[#7c3aed] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#2563eb]/25"
                  >
                    Send
                  </motion.button>
                </form>
              </GlassCard>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
