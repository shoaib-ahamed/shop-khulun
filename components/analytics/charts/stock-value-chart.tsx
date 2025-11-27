"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { date: "Jan", value: 125000 },
  { date: "Feb", value: 132000 },
  { date: "Mar", value: 128000 },
  { date: "Apr", value: 145000 },
  { date: "May", value: 152000 },
  { date: "Jun", value: 148000 },
  { date: "Jul", value: 165000 },
]

interface StockValueChartProps {
  dateRange: string
}

export function StockValueChart({ dateRange }: StockValueChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="stockGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="oklch(0.75 0.15 165)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="oklch(0.75 0.15 165)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.005 270)" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "oklch(0.25 0.005 270)" }}
          />
          <YAxis
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `$${value / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number) => [`$${value.toLocaleString()}`, "Stock Value"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="oklch(0.75 0.15 165)"
            fill="url(#stockGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
