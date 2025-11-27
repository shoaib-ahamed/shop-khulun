"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { segment: "Bronze", ltv: 150, customers: 1200 },
  { segment: "Silver", ltv: 450, customers: 800 },
  { segment: "Gold", ltv: 1200, customers: 350 },
  { segment: "Platinum", ltv: 3500, customers: 120 },
  { segment: "Diamond", ltv: 8500, customers: 45 },
]

export function CustomerLifetimeChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.005 270)" vertical={false} />
          <XAxis
            dataKey="segment"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "oklch(0.25 0.005 270)" }}
          />
          <YAxis
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number, name: string) => [
              name === "ltv" ? `$${value}` : value,
              name === "ltv" ? "Avg LTV" : "Customers",
            ]}
          />
          <Bar dataKey="ltv" fill="oklch(0.65 0.18 250)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
