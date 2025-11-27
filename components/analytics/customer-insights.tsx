"use client"

import { AnalyticsCard } from "./analytics-card"
import { NewVsReturningChart } from "./charts/new-vs-returning-chart"
import { CustomerLifetimeChart } from "./charts/customer-lifetime-chart"
import { RetentionCohortChart } from "./charts/retention-cohort-chart"
import { GeographicDistribution } from "./charts/geographic-distribution"
import { PurchaseFrequencyChart } from "./charts/purchase-frequency-chart"

interface CustomerInsightsProps {
  dateRange: string
}

export function CustomerInsights({ dateRange }: CustomerInsightsProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <AnalyticsCard title="New vs Returning Customers">
          <NewVsReturningChart />
        </AnalyticsCard>

        <AnalyticsCard title="Customer Lifetime Value">
          <CustomerLifetimeChart />
        </AnalyticsCard>

        <AnalyticsCard title="Retention Cohort Analysis" className="lg:col-span-2">
          <RetentionCohortChart />
        </AnalyticsCard>

        <AnalyticsCard title="Geographic Distribution">
          <GeographicDistribution />
        </AnalyticsCard>

        <AnalyticsCard title="Purchase Frequency">
          <PurchaseFrequencyChart />
        </AnalyticsCard>
      </div>
    </div>
  )
}
