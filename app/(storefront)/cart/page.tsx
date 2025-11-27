"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { BottomNav } from "@/components/storefront/bottom-nav"
import { CartItem } from "@/components/storefront/cart-item"
import { PromoCodeInput } from "@/components/storefront/promo-code-input"
import { OrderSummary } from "@/components/storefront/order-summary"
import { useCart } from "@/context/cart-context"

export default function CartPage() {
  const router = useRouter()
  const { items, totalPrice, totalItems, clearCart } = useCart()
  const [promoCode, setPromoCode] = useState<string | null>(null)
  const [discountPercent, setDiscountPercent] = useState(0)

  const discount = (totalPrice * discountPercent) / 100

  const handleApplyPromo = (code: string, percent: number) => {
    setPromoCode(code)
    setDiscountPercent(percent)
  }

  const handleRemovePromo = () => {
    setPromoCode(null)
    setDiscountPercent(0)
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col bg-background pb-20 md:pb-0">
        <header className="sticky top-0 z-40 flex h-14 items-center border-b border-border bg-background px-4">
          <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-2 text-lg font-semibold">Shopping Cart</h1>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
          </div>
          <div>
            <h2 className="mb-1 text-lg font-semibold">Your cart is empty</h2>
            <p className="text-sm text-muted-foreground">Browse our products and add items to your cart</p>
          </div>
          <Button asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>

        <BottomNav />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background px-4">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="ml-2 text-lg font-semibold">
            Cart ({totalItems} {totalItems === 1 ? "item" : "items"})
          </h1>
        </div>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={clearCart}>
          Clear All
        </Button>
      </header>

      <main className="px-4 py-4 md:px-6">
        <div className="mx-auto max-w-4xl md:grid md:grid-cols-[1fr_320px] md:gap-6">
          {/* Cart Items */}
          <div className="space-y-3">
            {items.map((item) => (
              <CartItem key={item.product.id} item={item} />
            ))}

            {/* Continue Shopping */}
            <Link
              href="/products"
              className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-dashed border-border py-4 text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary"
            >
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Link>
          </div>

          {/* Sidebar - Order Summary */}
          <div className="mt-6 space-y-4 md:mt-0">
            {/* Promo Code */}
            <div className="rounded-xl bg-card p-4 shadow-sm">
              <h3 className="mb-3 font-semibold">Promo Code</h3>
              <PromoCodeInput onApply={handleApplyPromo} appliedCode={promoCode} onRemove={handleRemovePromo} />
            </div>

            {/* Order Summary */}
            <OrderSummary subtotal={totalPrice} discount={discount} />
          </div>
        </div>
      </main>

      {/* Sticky Checkout Button (mobile) */}
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-border bg-card p-4 md:hidden">
        <div className="mb-2 flex justify-between">
          <span className="text-muted-foreground">Total</span>
          <span className="text-lg font-bold">${(totalPrice - discount).toFixed(2)}</span>
        </div>
        <Button asChild size="lg" className="w-full">
          <Link href="/checkout">Proceed to Checkout</Link>
        </Button>
      </div>

      <BottomNav />
    </div>
  )
}
