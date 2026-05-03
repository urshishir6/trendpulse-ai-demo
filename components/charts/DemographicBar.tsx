"use client";

import { useId } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type DemographicRow = { label: string; value: number };

type Props = {
  title: string;
  data: DemographicRow[];
  height?: number;
};

export function DemographicBar({ title, data, height = 220 }: Props) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `bar-${rawId}`;

  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-slate-800">{title}</p>
      <div style={{ width: "100%", height }} className="min-h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, left: 8, bottom: 4 }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="label"
              width={88}
              tick={{ fontSize: 11, fill: "#475569" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(37,99,235,0.06)" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.5)",
                background: "rgba(255,255,255,0.9)",
                backdropFilter: "blur(12px)",
              }}
            />
            <Bar dataKey="value" radius={[0, 8, 8, 0]} fill={`url(#${gradId})`} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
