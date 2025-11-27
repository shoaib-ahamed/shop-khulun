"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"

const data = [
  { name: "A Items (80% value)", value: 20, color: "oklch(0.65 0.18 250)" },
  { name: "B Items (15% value)", value: 30, color: "oklch(0.75 0.15 165)" },
  { name: "C Items (5% value)", value: 50, color: "oklch(0.75 0.18 55)" },
]

export function AbcAnalysisChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            outerRadius={100}
            dataKey="value"
            label={({ name, percent }) => `${((percent || 0) * 100).toFixed(0)}%`}
            labelLine={{ stroke: "oklch(0.65 0 0)" }}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number) => [`${value}% of items`, "Share"]}
          />
          <Legend formatter={(value) => <span style={{ color: "oklch(0.95 0 0)" }}>{value}</span>} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
