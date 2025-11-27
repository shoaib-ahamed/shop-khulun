"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"

const data = [
  { time: "00:00", fcp: 1.2, lcp: 2.1, ttfb: 0.3 },
  { time: "04:00", fcp: 1.1, lcp: 1.9, ttfb: 0.28 },
  { time: "08:00", fcp: 1.4, lcp: 2.4, ttfb: 0.35 },
  { time: "12:00", fcp: 1.6, lcp: 2.8, ttfb: 0.42 },
  { time: "16:00", fcp: 1.5, lcp: 2.6, ttfb: 0.38 },
  { time: "20:00", fcp: 1.3, lcp: 2.2, ttfb: 0.32 },
  { time: "24:00", fcp: 1.2, lcp: 2.0, ttfb: 0.3 },
]

interface PageLoadChartProps {
  dateRange: string
}

export function PageLoadChart({ dateRange }: PageLoadChartProps) {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
            tickFormatter={(value) => `${value}s`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number) => [`${value}s`, ""]}
          />
          <Legend />
          <Line type="monotone" dataKey="fcp" name="FCP" stroke="oklch(0.65 0.18 250)" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="lcp" name="LCP" stroke="oklch(0.75 0.15 165)" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="ttfb" name="TTFB" stroke="oklch(0.75 0.18 55)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
