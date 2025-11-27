"use client"

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { time: "00:00", p50: 85, p95: 180, p99: 320 },
  { time: "04:00", p50: 78, p95: 165, p99: 290 },
  { time: "08:00", p50: 95, p95: 210, p99: 380 },
  { time: "12:00", p50: 120, p95: 280, p99: 450 },
  { time: "16:00", p50: 105, p95: 240, p99: 410 },
  { time: "20:00", p50: 88, p95: 190, p99: 340 },
  { time: "24:00", p50: 82, p95: 175, p99: 310 },
]

interface ApiResponseChartProps {
  dateRange: string
}

export function ApiResponseChart({ dateRange }: ApiResponseChartProps) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="p50Gradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="oklch(0.65 0.18 250)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="oklch(0.65 0.18 250)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.005 270)" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "oklch(0.25 0.005 270)" }}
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
          <Area
            type="monotone"
            dataKey="p99"
            name="p99"
            stroke="oklch(0.65 0.2 25)"
            fill="oklch(0.65 0.2 25)"
            fillOpacity={0.1}
            strokeWidth={1}
          />
          <Area
            type="monotone"
            dataKey="p95"
            name="p95"
            stroke="oklch(0.75 0.18 55)"
            fill="oklch(0.75 0.18 55)"
            fillOpacity={0.2}
            strokeWidth={1}
          />
          <Area
            type="monotone"
            dataKey="p50"
            name="p50"
            stroke="oklch(0.65 0.18 250)"
            fill="url(#p50Gradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
