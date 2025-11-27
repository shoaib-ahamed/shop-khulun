"use client"

import { AnalyticsCard } from "./analytics-card"
import { StockValueChart } from "./charts/stock-value-chart"
import { TurnoverRateChart } from "./charts/turnover-rate-chart"
import { DeadStockTable } from "./tables/dead-stock-table"
import { ReorderAlertsTable } from "./tables/reorder-alerts-table"
import { AbcAnalysisChart } from "./charts/abc-analysis-chart"
import { useInventoryAnalytics } from "@/hooks/queries/useAnalytics"
import Skeleton from "react-loading-skeleton"
import "react-loading-skeleton/dist/skeleton.css"

interface InventoryAnalyticsProps {
  dateRange: string
}

export function InventoryAnalytics({ dateRange }: InventoryAnalyticsProps) {
  const { data, isLoading } = useInventoryAnalytics()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton height={300} />
          <Skeleton height={300} />
          <Skeleton height={300} />
          <Skeleton height={300} />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <AnalyticsCard title="Stock Value Over Time" className="lg:col-span-2">
          <StockValueChart dateRange={dateRange} />
        </AnalyticsCard>

        <AnalyticsCard title="Turnover Rate by Product">
          <TurnoverRateChart />
        </AnalyticsCard>

        <AnalyticsCard title="ABC Analysis">
          <AbcAnalysisChart />
        </AnalyticsCard>

        <AnalyticsCard title="Dead Stock Identification">
          <DeadStockTable />
        </AnalyticsCard>

        <AnalyticsCard title="Reorder Point Alerts">
          <ReorderAlertsTable data={data?.low_stock || []} />
        </AnalyticsCard>
      </div>
    </div>
  )
}
