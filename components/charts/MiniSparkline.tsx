"use client";

import type { TrendPoint } from "@/lib/types";
import { useId } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

type Props = {
  data: TrendPoint[];
  height?: number;
};

export function MiniSparkline({ data, height = 44 }: Props) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `spark-${rawId}`;

  return (
    <div style={{ width: "100%", height }} className="opacity-90">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 4, left: 4, bottom: 4 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <Line type="monotone" dataKey="value" stroke={`url(#${gradId})`} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
