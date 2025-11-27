"use client"

import { usePOSStore } from "@/lib/pos-store"
import { StatusBar } from "@/components/pos/status-bar"
import { ProductGrid } from "@/components/pos/product-grid"
import { CartPanel } from "@/components/pos/cart-panel"
import { PaymentScreen } from "@/components/pos/payment-screen"
import { OrdersScreen } from "@/components/pos/orders-screen"
import { CashManagementScreen } from "@/components/pos/cash-management-screen"
import { Navigation } from "@/components/pos/navigation"

export default function POSPage() {
  const { currentScreen } = usePOSStore()

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <StatusBar />

      <main className="flex-1 overflow-hidden">
        {currentScreen === "pos" && (
          <div className="h-full flex">
            {/* Products section - 60% */}
            <div className="w-[60%] border-r border-border overflow-hidden">
              <ProductGrid />
            </div>

            {/* Cart section - 40% */}
            <div className="w-[40%] overflow-hidden">
              <CartPanel />
            </div>
          </div>
        )}

        {currentScreen === "payment" && <PaymentScreen />}
        {currentScreen === "orders" && <OrdersScreen />}
        {currentScreen === "cash" && <CashManagementScreen />}
      </main>

      {currentScreen !== "payment" && <Navigation />}
    </div>
  )
}
