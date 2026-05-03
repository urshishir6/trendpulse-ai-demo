"use client";

import type { TrendPoint } from "@/lib/types";
import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = {
  data: TrendPoint[];
  height?: number;
};

export function TrendAreaChart({ data, height = 320 }: Props) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const areaFillId = `areaFill-${rawId}`;
  const areaStrokeId = `areaStroke-${rawId}`;

  return (
    <div style={{ width: "100%", height }} className="min-h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 4 }}>
          <defs>
            <linearGradient id={areaFillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id={areaStrokeId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.22)" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.5)",
              background: "rgba(255,255,255,0.88)",
              backdropFilter: "blur(12px)",
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={`url(#${areaStrokeId})`}
            strokeWidth={2.5}
            fillOpacity={1}
            fill={`url(#${areaFillId})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
