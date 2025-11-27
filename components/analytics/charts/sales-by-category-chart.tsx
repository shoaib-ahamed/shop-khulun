"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"

const data = [
  { name: "Electronics", value: 35, color: "oklch(0.65 0.18 250)" },
  { name: "Clothing", value: 25, color: "oklch(0.75 0.15 165)" },
  { name: "Home & Garden", value: 20, color: "oklch(0.75 0.18 55)" },
  { name: "Sports", value: 12, color: "oklch(0.65 0.2 25)" },
  { name: "Other", value: 8, color: "oklch(0.7 0.15 300)" },
]

export function SalesByCategoryChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
            label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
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
            formatter={(value: number) => [`${value}%`, "Share"]}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
