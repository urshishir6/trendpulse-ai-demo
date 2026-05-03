"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, LineChart as LineChartIcon, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { TrendLineChart } from "@/components/charts/TrendLineChart";
import { GlassCard } from "@/components/ui/GlassCard";
import { getMarketVolatilitySeries, getQuickInsights, getRecentActivity } from "@/lib/mock-data";
import { useWorkspaceStore } from "@/store/workspace-store";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

export function DashboardContent() {
  const displayName = useWorkspaceStore((s) => s.displayName);
  const volatility = getMarketVolatilitySeries();
  const insights = getQuickInsights();
  const activity = getRecentActivity();

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="mx-auto max-w-6xl space-y-8">
      <motion.section variants={item}>
        <GlassCard className="overflow-hidden p-8 md:p-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#2563eb]">
                Today
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                Welcome back, {displayName}.
              </h1>
              <p className="mt-3 max-w-xl text-lg text-slate-600">
                Here&apos;s what&apos;s trending today — volatility is elevated across creator-led narratives.
              </p>
            </div>
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-xl border border-white/55 bg-white/55 px-4 py-2 text-sm font-semibold text-[#2563eb] shadow-sm backdrop-blur-md transition-colors hover:bg-white/75"
            >
              Analyze a trend <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </GlassCard>
      </motion.section>

      <motion.section variants={item} className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="p-6 lg:col-span-1">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Trend Pulse
              </p>
              <p className="text-lg font-bold text-slate-900">Market volatility</p>
            </div>
            <span className="rounded-full bg-[#2563eb]/10 px-3 py-1 text-xs font-semibold text-[#2563eb]">
              Live mock
            </span>
          </div>
          <TrendLineChart data={volatility} height={220} />
          <p className="mt-3 text-xs text-slate-500">
            Rolling pulse across sampled themes — structured for real feeds next.
          </p>
        </GlassCard>

        <div className="grid gap-4 lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Quick insights
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {insights.map((card, i) => (
              <motion.div key={card.title} variants={item} custom={i}>
                <GlassCard className="group h-full p-5 transition-shadow hover:shadow-lg hover:shadow-[#2563eb]/10">
                  <div className="flex items-start justify-between gap-2">
                    <Sparkles className="h-5 w-5 shrink-0 text-[#7c3aed]" />
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {card.deltaLabel}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.summary}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.section variants={item}>
        <GlassCard className="p-6 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <LineChartIcon className="h-5 w-5 text-[#2563eb]" />
              <h2 className="text-lg font-bold text-slate-900">Recent activity</h2>
            </div>
            <Link
              href="/copy-generator"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#7c3aed] hover:underline"
            >
              Open copy generator <Wand2 className="h-4 w-4" />
            </Link>
          </div>
          <ul className="divide-y divide-white/40">
            {activity.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0">
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md ${
                      row.type === "analysis"
                        ? "bg-gradient-to-br from-[#2563eb] to-[#4f46e5]"
                        : "bg-gradient-to-br from-[#7c3aed] to-[#db2777]"
                    }`}
                  >
                    {row.type === "analysis" ? (
                      <Sparkles className="h-4 w-4" />
                    ) : (
                      <Wand2 className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="font-semibold text-slate-900">{row.title}</p>
                    <p className="text-sm text-slate-500">{row.subtitle}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </GlassCard>
      </motion.section>
    </motion.div>
  );
}
