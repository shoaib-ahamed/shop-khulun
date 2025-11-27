"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SalesAnalytics } from "@/components/analytics/sales-analytics"
import { InventoryAnalytics } from "@/components/analytics/inventory-analytics"
import { CustomerInsights } from "@/components/analytics/customer-insights"
import { PerformanceMetrics } from "@/components/analytics/performance-metrics"
import { DashboardHeader } from "@/components/analytics/dashboard-header"
import { BarChart3, Package, Users, Activity } from "lucide-react"

export function AnalyticsDashboard() {
  const [dateRange, setDateRange] = useState("7d")

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader dateRange={dateRange} setDateRange={setDateRange} />

      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="sales" className="space-y-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger
              value="sales"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Sales</span>
            </TabsTrigger>
            <TabsTrigger
              value="inventory"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Inventory</span>
            </TabsTrigger>
            <TabsTrigger
              value="customers"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Customers</span>
            </TabsTrigger>
            <TabsTrigger
              value="performance"
              className="gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Performance</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="space-y-6">
            <SalesAnalytics dateRange={dateRange} />
          </TabsContent>

          <TabsContent value="inventory" className="space-y-6">
            <InventoryAnalytics dateRange={dateRange} />
          </TabsContent>

          <TabsContent value="customers" className="space-y-6">
            <CustomerInsights dateRange={dateRange} />
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <PerformanceMetrics dateRange={dateRange} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
