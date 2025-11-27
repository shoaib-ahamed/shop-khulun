"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts"

const data = [
  { date: "Mon", revenue: 4200, previousRevenue: 3800, orders: 45, previousOrders: 42 },
  { date: "Tue", revenue: 3800, previousRevenue: 4100, orders: 38, previousOrders: 40 },
  { date: "Wed", revenue: 5200, previousRevenue: 4500, orders: 52, previousOrders: 48 },
  { date: "Thu", revenue: 4800, previousRevenue: 4200, orders: 48, previousOrders: 44 },
  { date: "Fri", revenue: 6200, previousRevenue: 5800, orders: 62, previousOrders: 58 },
  { date: "Sat", revenue: 7800, previousRevenue: 6900, orders: 78, previousOrders: 70 },
  { date: "Sun", revenue: 5400, previousRevenue: 5100, orders: 54, previousOrders: 52 },
]

interface RevenueChartProps {
  comparePeriods: boolean
  dateRange: string
}

export function RevenueChart({ comparePeriods }: RevenueChartProps) {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="oklch(0.65 0.18 250)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="oklch(0.65 0.18 250)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="previousGradient" x1="0" y1="0" x2="0" y2="1">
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
            formatter={(value: number) => [`$${value.toLocaleString()}`, ""]}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="oklch(0.65 0.18 250)"
            fill="url(#revenueGradient)"
            strokeWidth={2}
          />
          {comparePeriods && (
            <Area
              type="monotone"
              dataKey="previousRevenue"
              name="Previous Period"
              stroke="oklch(0.75 0.15 165)"
              fill="url(#previousGradient)"
              strokeWidth={2}
              strokeDasharray="5 5"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
