"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

type Slice = { name: string; value: number; color: string };

type Props = {
  positive: number;
  neutral: number;
  negative: number;
  height?: number;
};

export function SentimentDonut({ positive, neutral, negative, height = 220 }: Props) {
  const data: Slice[] = [
    { name: "Positive", value: positive, color: "#2563eb" },
    { name: "Neutral", value: neutral, color: "#94a3b8" },
    { name: "Negative", value: negative, color: "#f97316" },
  ];

  return (
    <div style={{ width: "100%", height }} className="min-h-[200px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="88%"
            paddingAngle={3}
            stroke="rgba(255,255,255,0.65)"
            strokeWidth={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(v: number, name: string) => [`${v}%`, name]}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid rgba(255,255,255,0.5)",
              background: "rgba(255,255,255,0.9)",
              backdropFilter: "blur(12px)",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
