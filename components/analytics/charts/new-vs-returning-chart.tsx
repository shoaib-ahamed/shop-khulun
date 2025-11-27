"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"

const data = [
  { name: "New Customers", value: 35, color: "oklch(0.65 0.18 250)" },
  { name: "Returning Customers", value: 65, color: "oklch(0.75 0.15 165)" },
]

export function NewVsReturningChart() {
  return (
    <div className="h-[280px] w-full flex items-center">
      <ResponsiveContainer width="60%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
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
      <div className="flex flex-col gap-3">
        {data.map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <div>
              <p className="text-sm font-medium text-foreground">{item.value}%</p>
              <p className="text-xs text-muted-foreground">{item.name}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
