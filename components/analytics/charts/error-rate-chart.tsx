"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts"

const data = [
  { time: "00:00", rate: 0.12 },
  { time: "04:00", rate: 0.08 },
  { time: "08:00", rate: 0.15 },
  { time: "12:00", rate: 0.22 },
  { time: "16:00", rate: 0.18 },
  { time: "20:00", rate: 0.11 },
  { time: "24:00", rate: 0.09 },
]

interface ErrorRateChartProps {
  dateRange: string
}

export function ErrorRateChart({ dateRange }: ErrorRateChartProps) {
  return (
    <div className="h-[280px] w-full">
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
            tickFormatter={(value) => `${value}%`}
            domain={[0, 0.5]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number) => [`${value}%`, "Error Rate"]}
          />
          <ReferenceLine
            y={0.2}
            stroke="oklch(0.65 0.2 25)"
            strokeDasharray="5 5"
            label={{
              value: "SLA Threshold",
              fill: "oklch(0.65 0.2 25)",
              fontSize: 10,
              position: "right",
            }}
          />
          <Line
            type="monotone"
            dataKey="rate"
            stroke="oklch(0.65 0.2 25)"
            strokeWidth={2}
            dot={{ fill: "oklch(0.65 0.2 25)", strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, fill: "oklch(0.65 0.2 25)" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
