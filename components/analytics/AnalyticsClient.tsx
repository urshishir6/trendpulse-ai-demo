"use client";

import { motion } from "framer-motion";
import { Download, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TrendLineChart } from "@/components/charts/TrendLineChart";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlowingButton } from "@/components/ui/GlowingButton";
import { getAnalyticsPerformanceSeries, getPlatformComparison } from "@/lib/mock-data";

const roiEstimate = { label: "ROI estimation", value: "3.4×", hint: "Blended paid + organic efficiency" };

export function AnalyticsClient() {
  const performance = getAnalyticsPerformanceSeries();
  const platforms = getPlatformComparison();
  const [exportNote, setExportNote] = useState<string | null>(null);

  const combo = platforms.map((p) => ({
    platform: p.platform,
    impressions: p.impressions,
    engagement: p.engagement * 200,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <GlassCard className="p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#2563eb]">
              Analytics
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Performance cockpit
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Mock metrics feel live — swap in warehouse exports when ready.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <GlowingButton
              type="button"
              variant="ghost"
              className="shadow-md"
              onClick={() => {
                setExportNote("PDF report queued (mock). Check downloads shortly.");
                window.setTimeout(() => setExportNote(null), 4200);
              }}
            >
              <span className="flex items-center gap-2">
                <Download className="h-4 w-4" /> Download PDF report
              </span>
            </GlowingButton>
            {exportNote ? (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-xs text-right text-xs font-medium text-emerald-700"
              >
                {exportNote}
              </motion.p>
            ) : null}
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Impressions", value: "1.24M", chip: "+12% WoW" },
          { label: "Engagement rate", value: "4.8%", chip: "+0.6 pts" },
          { label: "CTR", value: "2.3%", chip: "+0.2 pts" },
          { label: roiEstimate.label, value: roiEstimate.value, chip: roiEstimate.hint },
        ].map((m, i) => (
          <motion.div
            key={m.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <GlassCard className="h-full p-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{m.label}</p>
                <TrendingUp className="h-4 w-4 text-[#2563eb]" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{m.value}</p>
              <p className="mt-2 text-xs font-semibold text-emerald-600">{m.chip}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <GlassCard className="p-6 lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Performance over time</h2>
              <p className="text-sm text-slate-500">Weekly blended reach index.</p>
            </div>
          </div>
          <TrendLineChart data={performance} height={280} />
        </GlassCard>

        <GlassCard className="p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Platform comparison</h2>
          <p className="text-sm text-slate-500">Impressions vs scaled engagement.</p>
          <div className="mt-4 h-[280px] min-h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={combo} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" vertical={false} />
                <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.5)",
                    background: "rgba(255,255,255,0.9)",
                    backdropFilter: "blur(12px)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="impressions" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="engagement" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Engagement bars use a scaled index for chart readability (mock).
          </p>
        </GlassCard>
      </div>

    </div>
  );
}
