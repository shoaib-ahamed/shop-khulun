"use client"

import { AnalyticsCard } from "./analytics-card"
import { PageLoadChart } from "./charts/page-load-chart"
import { ApiResponseChart } from "./charts/api-response-chart"
import { ErrorRateChart } from "./charts/error-rate-chart"
import { UptimeDisplay } from "./charts/uptime-display"
import { DatabasePerformanceChart } from "./charts/database-performance-chart"

interface PerformanceMetricsProps {
  dateRange: string
}

export function PerformanceMetrics({ dateRange }: PerformanceMetricsProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
        <AnalyticsCard title="Uptime" className="xl:col-span-1">
          <UptimeDisplay />
        </AnalyticsCard>

        <AnalyticsCard title="Page Load Times" className="xl:col-span-3">
          <PageLoadChart dateRange={dateRange} />
        </AnalyticsCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <AnalyticsCard title="API Response Times">
          <ApiResponseChart dateRange={dateRange} />
        </AnalyticsCard>

        <AnalyticsCard title="Error Rate">
          <ErrorRateChart dateRange={dateRange} />
        </AnalyticsCard>

        <AnalyticsCard title="Database Query Performance" className="lg:col-span-2">
          <DatabasePerformanceChart dateRange={dateRange} />
        </AnalyticsCard>
      </div>
    </div>
  )
}
