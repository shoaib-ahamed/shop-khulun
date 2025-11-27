"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

const data = [
  { query: "SELECT users", avg: 12, max: 45 },
  { query: "INSERT orders", avg: 25, max: 89 },
  { query: "UPDATE inventory", avg: 18, max: 62 },
  { query: "JOIN products", avg: 35, max: 120 },
  { query: "Aggregation", avg: 45, max: 180 },
  { query: "Full text search", avg: 28, max: 95 },
]

interface DatabasePerformanceChartProps {
  dateRange: string
}

export function DatabasePerformanceChart({ dateRange }: DatabasePerformanceChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.005 270)" vertical={false} />
          <XAxis
            dataKey="query"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "oklch(0.25 0.005 270)" }}
            angle={-20}
            textAnchor="end"
            height={60}
          />
          <YAxis
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}ms`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number) => [`${value}ms`, ""]}
          />
          <Legend />
          <Bar dataKey="avg" name="Avg Time" fill="oklch(0.65 0.18 250)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="max" name="Max Time" fill="oklch(0.75 0.18 55)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
