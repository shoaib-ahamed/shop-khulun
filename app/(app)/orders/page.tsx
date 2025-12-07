"use client"

import * as React from "react"
import { useOrders, useUpdateOrder } from "@/hooks/use-orders"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Filter, Download, MoreVertical, Eye, FileText, RefreshCw, CreditCard, ChevronLeft, ChevronRight } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { TableRowSkeleton } from "@/components/shared/loading-skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { EmptyState } from "@/components/shared/empty-state"
import { ShoppingCart } from "lucide-react"
import { useTenant } from "@/context/tenant-context"

const statusConfig = {
  pending: { label: "Pending", variant: "secondary" as const, color: "text-orange-500" },
  processing: { label: "Processing", variant: "default" as const, color: "text-blue-500" },
  shipped: { label: "Shipped", variant: "outline" as const, color: "text-purple-500" },
  completed: { label: "Completed", variant: "default" as const, color: "text-green-500" },
}

const paymentIcons = {
  card: <CreditCard className="h-4 w-4" />,
  paypal: <span className="text-xs font-bold">PP</span>,
  bank: <span className="text-xs font-bold">BK</span>,
  cash: <span className="text-xs font-bold">💵</span>,
}

export default function OrdersPage() {
  const { tenantId } = useTenant()
  const [activeTab, setActiveTab] = React.useState("all")
  const [selectedOrders, setSelectedOrders] = React.useState<string[]>([])
  const [page, setPage] = React.useState(1)

  // Use useOrders hook to fetch orders
  const { data: ordersResponse, isLoading, error } = useOrders(tenantId!)
  const updateOrder = useUpdateOrder()

  console.log({ordersResponse})

  // Extract orders from response
  const allOrders = ordersResponse?.orders || []
  const totalOrders = allOrders.length
  const orders = allOrders.slice((page - 1) * 10, page * 10)
  const totalPages = Math.ceil(totalOrders / 10)

  console.log('Orders data:', { allOrders, isLoading, error })

  const toggleOrderSelection = (id: string) => {
    setSelectedOrders((prev) => (prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]))
  }

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    await updateOrder.mutateAsync({ tenantId: tenantId!, id, updates: { status: newStatus } })
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setPage(1) // Reset to first page on filter change
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load orders"
        titleBengali="অর্ডার লোড করতে ব্যর্থ"
        onRetry={() => window.location.reload()}
      />
    )
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">অর্ডার (Orders)</h1>
            <p className="text-muted-foreground">
              আপনার সমস্ত অর্ডার পরিচালনা এবং ট্র্যাক করুন (Manage and track all your orders)
            </p>
          </div>
          <Button>
            <Download className="mr-2 h-4 w-4" />
            অর্ডার রপ্তানি করুন (Export Orders)
          </Button>
        </div>

        {/* Status Tabs */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">সব অর্ডার (All)</TabsTrigger>
            <TabsTrigger value="pending">অপেক্ষমাণ (Pending)</TabsTrigger>
            <TabsTrigger value="processing">প্রক্রিয়াধীন (Processing)</TabsTrigger>
            <TabsTrigger value="shipped">প্রেরিত (Shipped)</TabsTrigger>
            <TabsTrigger value="completed">সম্পন্ন (Completed)</TabsTrigger>
          </TabsList>

          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-1 gap-2">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search by order ID..." className="pl-9" />
                  </div>
                  <Button variant="outline">
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                  </Button>
                </div>
              </div>

              {/* Bulk Actions */}
              {selectedOrders.length > 0 && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
                  <span className="text-sm font-medium">
                    {selectedOrders.length} order{selectedOrders.length > 1 ? "s" : ""} selected
                  </span>
                  <div className="ml-auto flex gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="outline">
                          Update Status
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem onClick={() => selectedOrders.forEach(id => handleStatusUpdate(id, 'pending'))}>
                          Mark as Pending
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => selectedOrders.forEach(id => handleStatusUpdate(id, 'processing'))}>
                          Mark as Processing
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => selectedOrders.forEach(id => handleStatusUpdate(id, 'shipped'))}>
                          Mark as Shipped
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => selectedOrders.forEach(id => handleStatusUpdate(id, 'completed'))}>
                          Mark as Completed
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <TabsContent value={activeTab} className="space-y-4">
            {/* Orders Table */}
            {isLoading ? (
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <TableRowSkeleton key={i} columns={8} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : orders.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title="No orders found"
                titleBengali="কোনো অর্ডার পাওয়া যায়নি"
                description="Orders matching your filters will appear here."
                descriptionBengali="আপনার ফিল্টারের সাথে মেলে এমন অর্ডার এখানে প্রদর্শিত হবে।"
              />
            ) : (
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {orders.map((order: any) => (
                      <div key={order.id} className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50">
                        <Checkbox
                          checked={selectedOrders.includes(order.id)}
                          onCheckedChange={() => toggleOrderSelection(order.id)}
                        />

                        <div className="flex items-center gap-3 min-w-[200px]">
                          <Avatar>
                            <AvatarImage src="/placeholder.svg" />
                            <AvatarFallback>O</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Customer ID: {order.customer_id?.slice(0, 8) || 'N/A'}</p>
                          <p className="text-sm text-muted-foreground">{order.source}</p>
                        </div>

                        <div className="text-center min-w-[100px]">
                          <p className="text-sm text-muted-foreground">Total</p>
                          <p className="font-semibold">${order.total.toFixed(2)}</p>
                        </div>

                        <div className="flex items-center justify-center min-w-[60px]">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                            {paymentIcons[order.payment_method as keyof typeof paymentIcons] || paymentIcons.cash}
                          </div>
                        </div>

                        <div className="min-w-[120px]">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" className="w-full bg-transparent">
                                <Badge
                                  variant={statusConfig[order.status as keyof typeof statusConfig]?.variant || 'default'}
                                  className="cursor-pointer"
                                >
                                  {statusConfig[order.status as keyof typeof statusConfig]?.label || order.status}
                                </Badge>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuLabel>Change Status</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleStatusUpdate(order.id, 'pending')}>Pending</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(order.id, 'processing')}>Processing</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(order.id, 'shipped')}>Shipped</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusUpdate(order.id, 'completed')}>Completed</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <FileText className="mr-2 h-4 w-4" />
                              Generate Invoice
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Showing {((page - 1) * 10) + 1}-{Math.min(page * 10, totalOrders)} of {totalOrders} orders
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={page === 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}
