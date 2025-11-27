"use client"

import { usePOSStore } from "@/lib/pos-store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Printer, RotateCcw, ShoppingBag, TrendingUp, CreditCard, Banknote, Smartphone } from "lucide-react"
import { cn } from "@/lib/utils"

export function OrdersScreen() {
  const { language, orders, setCurrentScreen, refundOrder } = usePOSStore()

  const todaysOrders = orders.filter((order) => {
    const today = new Date()
    const orderDate = new Date(order.createdAt)
    return orderDate.toDateString() === today.toDateString()
  })

  const completedOrders = todaysOrders.filter((o) => o.status === "completed")
  const totalSales = completedOrders.reduce((sum, o) => sum + o.total, 0)
  const avgOrderValue = completedOrders.length > 0 ? Math.round(totalSales / completedOrders.length) : 0

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case "bkash":
        return <Smartphone className="w-4 h-4 text-[#E2136E]" />
      case "card":
        return <CreditCard className="w-4 h-4" />
      default:
        return <Banknote className="w-4 h-4" />
    }
  }

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setCurrentScreen("pos")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-bold">{language === "bn" ? "অর্ডার ইতিহাস" : "Order History"}</h1>
      </header>

      {/* Daily summary */}
      <div className="p-4 border-b border-border">
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                {language === "bn" ? "আজকের অর্ডার" : "Today's Orders"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{todaysOrders.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                {language === "bn" ? "মোট বিক্রয়" : "Total Sales"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-success">৳{totalSales}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {language === "bn" ? "গড় অর্ডার" : "Avg Order"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">৳{avgOrderValue}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Orders list */}
      <div className="flex-1 overflow-y-auto p-4">
        {todaysOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <ShoppingBag className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg">{language === "bn" ? "আজ কোনো অর্ডার নেই" : "No orders today"}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todaysOrders.map((order) => (
              <Card key={order.id} className={cn("transition-all", order.status === "refunded" && "opacity-60")}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">#{order.orderNumber}</span>
                        <Badge variant={order.status === "completed" ? "default" : "destructive"} className="text-xs">
                          {order.status === "completed"
                            ? language === "bn"
                              ? "সম্পন্ন"
                              : "Completed"
                            : language === "bn"
                              ? "রিফান্ড"
                              : "Refunded"}
                        </Badge>
                        {getPaymentIcon(order.paymentMethod)}
                      </div>

                      <p className="text-sm text-muted-foreground">
                        {formatTime(order.createdAt)}
                        {order.customer && ` • ${order.customer.name}`}
                      </p>

                      <p className="text-sm mt-1">
                        {order.items.length} {language === "bn" ? "টি আইটেম" : "items"}
                        <span className="mx-1">•</span>
                        {order.items
                          .slice(0, 2)
                          .map((i) => (language === "bn" ? i.product.nameBn : i.product.name))
                          .join(", ")}
                        {order.items.length > 2 && "..."}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-bold">৳{order.total}</p>

                      <div className="flex gap-1 mt-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Printer className="w-4 h-4" />
                        </Button>
                        {order.status === "completed" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => refundOrder(order.id)}
                          >
                            <RotateCcw className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
