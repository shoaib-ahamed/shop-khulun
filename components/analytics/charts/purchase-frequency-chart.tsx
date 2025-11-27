"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { frequency: "1x", customers: 4200 },
  { frequency: "2-3x", customers: 2800 },
  { frequency: "4-5x", customers: 1500 },
  { frequency: "6-10x", customers: 800 },
  { frequency: "11-20x", customers: 350 },
  { frequency: "20+", customers: 120 },
]

export function PurchaseFrequencyChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.005 270)" vertical={false} />
          <XAxis
            dataKey="frequency"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "oklch(0.25 0.005 270)" }}
          />
          <YAxis tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number) => [value.toLocaleString(), "Customers"]}
          />
          <Bar dataKey="customers" fill="oklch(0.7 0.15 300)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
