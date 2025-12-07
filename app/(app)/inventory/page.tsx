"use client"
import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Package, TrendingDown, AlertTriangle, DollarSign } from "lucide-react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { DashboardSkeleton } from "@/components/shared/loading-skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { useInventoryStats, useLowStockProducts } from "@/hooks/use-inventory"
import { useTenant } from "@/context/tenant-context"
import { Label } from "@radix-ui/react-label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

// Fallback data for when API is not yet connected
const fallbackStockMovement = [
  { date: "2025-01-20", product: "Wireless Headphones", action: "Sale", quantity: -5, reason: "Order #12345" },
  { date: "2025-01-20", product: "Smart Watch", action: "Restock", quantity: 50, reason: "Supplier delivery" },
  { date: "2025-01-19", product: "USB-C Cable", action: "Sale", quantity: -12, reason: "Bulk order" },
  { date: "2025-01-19", product: "Laptop Stand", action: "Adjustment", quantity: -2, reason: "Damaged items" },
  { date: "2025-01-18", product: "Phone Case", action: "Restock", quantity: 100, reason: "New shipment" },
]

const fallbackLowStockProducts = [
  { name: "Wireless Mouse", stock: 5, threshold: 10, reorderQty: 50, supplier: "TechSupply Co." },
  { name: "Mechanical Keyboard", stock: 8, threshold: 15, reorderQty: 30, supplier: "KeyMaster Inc." },
  { name: "Monitor", stock: 3, threshold: 5, reorderQty: 20, supplier: "Display World" },
  { name: "Laptop Stand", stock: 8, threshold: 10, reorderQty: 25, supplier: "Office Plus" },
]

const fallbackStockValueByCategory = [
  { name: "Audio", value: 15420, color: "hsl(var(--chart-1))" },
  { name: "Wearables", value: 12890, color: "hsl(var(--chart-2))" },
  { name: "Accessories", value: 8340, color: "hsl(var(--chart-3))" },
  { name: "Cables", value: 3560, color: "hsl(var(--chart-4))" },
]

export default function InventoryPage() {
  const { data: inventoryStats, isLoading, error, refetch } = useInventoryStats()
  const { data: lowStockData } = useLowStockProducts()

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load inventory"
        titleBengali="ইনভেন্টরি লোড করতে ব্যর্থ"
        onRetry={() => refetch()}
      />
    )
  }


  console.log(inventoryStats)

  // Use API data if available, otherwise fallbacks
  const stockMovement = inventoryStats?.inStock || fallbackStockMovement
  const lowStockProducts = inventoryStats?.data?.lowStockProducts || fallbackLowStockProducts
  const stockValueByCategory = inventoryStats?.data?.stockValueByCategory || fallbackStockValueByCategory

  const totalProducts = inventoryStats?.data?.total_products || 1247
  const totalStockValue = inventoryStats?.data?.total_stock_value || 40210
  const totalMovements = stockMovement.length

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">ইনভেন্টরি ব্যবস্থাপনা (Inventory Management)</h1>
            <p className="text-muted-foreground">
              স্টক স্তর, গতিবিধি ট্র্যাক করুন এবং পণ্য পুনরায় অর্ডার করুন (Track stock levels, movements, and reorder products)
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProducts.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Across 4 categories</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{lowStockProducts.length}</div>
              <p className="text-xs text-muted-foreground">Need reordering</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Stock Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalStockValue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Current inventory value</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Movements</CardTitle>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalMovements}</div>
              <p className="text-xs text-muted-foreground">This week</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Stock Adjustment Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Stock Adjustment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="product">Product</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="wh">Wireless Headphones</SelectItem>
                      <SelectItem value="sw">Smart Watch</SelectItem>
                      <SelectItem value="ls">Laptop Stand</SelectItem>
                      <SelectItem value="uc">USB-C Cable</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="action">Action Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select action" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="restock">Restock</SelectItem>
                      <SelectItem value="sale">Sale</SelectItem>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                      <SelectItem value="return">Return</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input id="quantity" type="number" placeholder="0" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="reason">Reason</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select reason" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="supplier">Supplier delivery</SelectItem>
                      <SelectItem value="damaged">Damaged items</SelectItem>
                      <SelectItem value="order">Customer order</SelectItem>
                      <SelectItem value="count">Stock count correction</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" placeholder="Add any additional notes..." rows={3} />
              </div>

              <Button className="w-full">Submit Adjustment</Button>

              {/* Recent Stock Movements */}
              <div className="space-y-4 pt-6">
                <h3 className="font-semibold">Recent Stock Movements</h3>
                <div className="space-y-2">
                  {stockMovement.map((movement, index) => (
                    <div key={index} className="flex items-center justify-between rounded-lg border border-border p-3">
                      <div>
                        <p className="font-medium">{movement.product} asdasd</p>
                        <p className="text-sm text-muted-foreground">{movement.reason}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={movement.action === "Restock" ? "default" : "secondary"}>
                          {movement.action}
                        </Badge>
                        <p
                          className={`text-sm font-semibold ${movement.quantity > 0 ? "text-green-500" : "text-red-500"
                            }`}
                        >
                          {movement.quantity > 0 ? "+" : ""}
                          {movement.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stock Value Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Stock Value by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stockValueByCategory}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {stockValueByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => `$${value.toLocaleString()}`}
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Products & Reorder Suggestions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-500" />
              Low Stock Products & Reorder Suggestions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div className="space-y-1">
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-muted-foreground">Supplier: {product.supplier}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Current Stock</p>
                      <p className="text-lg font-semibold text-orange-500">{product.stock}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Threshold</p>
                      <p className="text-lg font-semibold">{product.threshold}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground">Reorder Qty</p>
                      <p className="text-lg font-semibold">{product.reorderQty}</p>
                    </div>
                    <Button>Reorder Now</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
