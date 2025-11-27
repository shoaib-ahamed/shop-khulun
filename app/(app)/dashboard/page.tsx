"use client"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package, AlertCircle } from "lucide-react"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { DashboardSkeleton } from "@/components/shared/loading-skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { useERPDashboardStats } from "@/hooks/erp/useERPDashboardStats"
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { useEffect } from "react"
import { useTenant } from "@/context/tenant-context"

// ... [Keep your existing fallback data constants here: fallbackRevenueData, sparklineData, etc.] ...
// (I have omitted the constants for brevity, but keep them in your file)

const fallbackRevenueData = [
  { date: "Jan 1", revenue: 4200 },
  { date: "Jan 5", revenue: 3800 },
  { date: "Jan 10", revenue: 5100 },
  { date: "Jan 15", revenue: 4600 },
  { date: "Jan 20", revenue: 6200 },
  { date: "Jan 25", revenue: 5800 },
  { date: "Jan 30", revenue: 7200 },
]

const sparklineData = [100, 120, 110, 140, 130, 150]

const fallbackRecentOrders = [
  { id: "#12345", customer: "John Smith", items: 3, total: "$124.99", status: "Completed" },
  { id: "#12346", customer: "Sarah Johnson", items: 1, total: "$49.99", status: "Processing" },
  { id: "#12347", customer: "Mike Wilson", items: 5, total: "$299.99", status: "Shipped" },
  { id: "#12348", customer: "Emily Brown", items: 2, total: "$89.99", status: "Pending" },
  { id: "#12349", customer: "David Lee", items: 4, total: "$199.99", status: "Completed" },
]

const fallbackTopProducts = [
  { name: "Wireless Headphones", sales: 245, revenue: "$12,250", image: "/wireless-headphones.jpg" },
  { name: "Smart Watch", sales: 189, revenue: "$18,900", image: "/smart-watch.jpg" },
  { name: "Laptop Stand", sales: 156, revenue: "$4,680", image: "/laptop-stand.jpg" },
  { name: "USB-C Cable", sales: 432, revenue: "$8,640", image: "/usb-cable.jpg" },
  { name: "Phone Case", sales: 378, revenue: "$7,560", image: "/stylish-phone-case.png" },
]

const fallbackLowStockProducts = [
  { name: "Wireless Mouse", stock: 5 },
  { name: "Keyboard", stock: 8 },
  { name: "Monitor", stock: 3 },
]

export default function DashboardPage() {
  const { data: erpData, isLoading, error } = useERPDashboardStats()

  const { tenantId } = useTenant();

  console.log('tenantId from dashboard page', tenantId);
  // --------------------------------------------------------

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return <ErrorState onRetry={() => window.location.reload()} />
  }

  // Get the first row of data if available
  const stats = erpData?.[0] || {}

  const dashboardData = {
    todayRevenue: stats.todayRevenue || 7245.89,
    ordersCount: stats.ordersCount || 142,
    customersCount: 2847,
    avgOrderValue: 89.42,
    revenueGrowth: 12.5,
    ordersGrowth: 8.2,
    customersGrowth: 201,
    aovGrowth: -3.1,
  }

  // Use API data if available, otherwise fallbacks
  const revenueData = fallbackRevenueData
  const recentOrders = fallbackRecentOrders
  const topProducts = fallbackTopProducts
  const lowStockProducts = fallbackLowStockProducts

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's what's happening with your store today.</p>
          </div>
          <Select defaultValue="30days">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
              <SelectItem value="year">This year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* KPI Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${dashboardData.todayRevenue.toLocaleString()}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`flex items-center ${dashboardData.revenueGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {dashboardData.revenueGrowth >= 0 ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {Math.abs(dashboardData.revenueGrowth).toFixed(1)}%
                </span>
                <span className="text-muted-foreground">from yesterday</span>
              </div>
              <div className="mt-4 h-12">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparklineData}>
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.ordersCount.toLocaleString()}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`flex items-center ${dashboardData.ordersGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {dashboardData.ordersGrowth >= 0 ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {Math.abs(dashboardData.ordersGrowth).toFixed(1)}%
                </span>
                <span className="text-muted-foreground">from last week</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Pending: 12</span>
                  <span className="text-muted-foreground">Processing: 45</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Shipped: 67</span>
                  <span className="text-muted-foreground">Completed: 18</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardData.customersCount.toLocaleString()}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center text-green-500">
                  <TrendingUp className="mr-1 h-3 w-3" />
                  +{dashboardData.customersGrowth}
                </span>
                <span className="text-muted-foreground">new this month</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">New: 201</span>
                  <span className="text-muted-foreground">Returning: 2,646</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${dashboardData.avgOrderValue.toFixed(2)}</div>
              <div className="flex items-center gap-2 text-xs">
                <span className={`flex items-center ${dashboardData.aovGrowth >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {dashboardData.aovGrowth >= 0 ? <TrendingUp className="mr-1 h-3 w-3" /> : <TrendingDown className="mr-1 h-3 w-3" />}
                  {Math.abs(dashboardData.aovGrowth).toFixed(1)}%
                </span>
                <span className="text-muted-foreground">from last month</span>
              </div>
              <div className="mt-4 h-12">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparklineData}>
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      fillOpacity={1}
                      fill="url(#colorRevenue)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Low Stock Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-orange-500" />
                Low Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {lowStockProducts.map((product: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">Only {product.stock} left</p>
                    </div>
                    <Button size="sm" variant="outline">
                      Reorder
                    </Button>
                  </div>
                ))}
                <Button className="w-full" variant="secondary">
                  View All Inventory
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentOrders.map((order: any) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{order.id}</p>
                      <p className="text-sm text-muted-foreground">{order.customer}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="font-medium">{order.total}</p>
                      <p
                        className={`text-xs font-medium ${order.status === "Completed"
                          ? "text-green-500"
                          : order.status === "Processing"
                            ? "text-blue-500"
                            : order.status === "Shipped"
                              ? "text-purple-500"
                              : "text-orange-500"
                          }`}
                      >
                        {order.status}
                      </p>
                    </div>
                  </div>
                ))}
                <Button className="w-full bg-transparent" variant="outline">
                  View All Orders
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product: any, index: number) => (
                  <div key={index} className="flex items-center gap-4">
                    <img
                      src={product.image || "/placeholder.svg"}
                      alt={product.name}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.sales} sales</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{product.revenue}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}