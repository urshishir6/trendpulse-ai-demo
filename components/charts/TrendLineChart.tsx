"use client";

import type { TrendPoint } from "@/lib/types";
import { useId } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = {
  data: TrendPoint[];
  height?: number;
  stroke?: string;
  dataKey?: keyof TrendPoint;
};

export function TrendLineChart({
  data,
  height = 200,
  stroke = "#2563eb",
  dataKey = "value",
}: Props) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const lineGlowId = `lineGlow-${rawId}`;

  return (
    <div style={{ width: "100%", height }} className="min-h-[160px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id={lineGlowId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} width={36} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.5)",
              background: "rgba(255,255,255,0.85)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 12px 40px rgba(37,99,235,0.12)",
            }}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            stroke={`url(#${lineGlowId})`}
            strokeWidth={2.5}
            dot={false}
            activeDot={{ r: 5, fill: "#7c3aed", stroke: "#fff", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
