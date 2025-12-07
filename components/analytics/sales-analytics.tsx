"use client"

import { AnalyticsCard } from "./analytics-card"
import { RevenueChart } from "./charts/revenue-chart"
import { SalesByCategoryChart } from "./charts/sales-by-category-chart"
import { SalesHeatmap } from "./charts/sales-heatmap"
import { TopCustomersTable } from "./tables/top-customers-table"
import { PaymentMethodsChart } from "./charts/payment-methods-chart"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { useDashboardStats } from "@/hooks/use-dashboard"
import Skeleton from "react-loading-skeleton"
import "react-loading-skeleton/dist/skeleton.css"

interface SalesAnalyticsProps {
  dateRange: string
}

export function SalesAnalytics({ dateRange }: SalesAnalyticsProps) {
  const [comparePeriods, setComparePeriods] = useState(false)

  // Calculate start and end dates based on dateRange
  const endDate = new Date().toISOString().split('T')[0]
  const startDate = new Date()
  if (dateRange === '7d') startDate.setDate(startDate.getDate() - 7)
  else if (dateRange === '30d') startDate.setDate(startDate.getDate() - 30)
  else if (dateRange === '90d') startDate.setDate(startDate.getDate() - 90)
  const startDateStr = startDate.toISOString().split('T')[0]

  const { data: dashboardData, isLoading } = useDashboardStats()

  // Create revenue trend data from dashboard stats
  const revenueTrend = dashboardData?.data ? [{
    date: new Date().toISOString().split('T')[0],
    value: Number(dashboardData.data.today_revenue) || 0
  }] : []

  const data = {
    revenue_trend: revenueTrend,
    top_products: [], // Placeholder
    sales_by_category: [], // Placeholder
    payment_methods: [], // Placeholder
    sales_heatmap: [] // Placeholder
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton height={400} />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton height={300} />
          <Skeleton height={300} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Switch id="compare-periods" checked={comparePeriods} onCheckedChange={setComparePeriods} />
        <Label htmlFor="compare-periods" className="text-sm text-muted-foreground">
          Compare with previous period
        </Label>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AnalyticsCard title="Revenue Over Time" className="lg:col-span-2">
          <RevenueChart
            comparePeriods={comparePeriods}
            dateRange={dateRange}
            data={data?.revenue_trend || []}
          />
        </AnalyticsCard>

        <AnalyticsCard title="Sales by Category">
          <SalesByCategoryChart />
        </AnalyticsCard>

        <AnalyticsCard title="Payment Methods">
          <PaymentMethodsChart />
        </AnalyticsCard>

        <AnalyticsCard title="Sales by Hour" className="lg:col-span-2">
          <SalesHeatmap />
        </AnalyticsCard>

        <AnalyticsCard title="Top Customers" className="lg:col-span-2">
          <TopCustomersTable data={data?.top_products || []} />
        </AnalyticsCard>
      </div>
    </div>
  )
}
