"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { method: "Credit Card", amount: 45000, transactions: 420 },
  { method: "Debit Card", amount: 32000, transactions: 380 },
  { method: "PayPal", amount: 18000, transactions: 210 },
  { method: "Apple Pay", amount: 12000, transactions: 150 },
  { method: "Bank Transfer", amount: 8000, transactions: 45 },
]

export function PaymentMethodsChart() {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0.005 270)" horizontal={true} vertical={false} />
          <XAxis
            type="number"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `$${value / 1000}k`}
          />
          <YAxis
            type="category"
            dataKey="method"
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={90}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.18 0.005 270)",
              border: "1px solid oklch(0.25 0.005 270)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            formatter={(value: number, name: string) => [
              name === "amount" ? `$${value.toLocaleString()}` : value,
              name === "amount" ? "Total Amount" : "Transactions",
            ]}
          />
          <Bar dataKey="amount" fill="oklch(0.65 0.18 250)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
