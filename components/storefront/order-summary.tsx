"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface OrderSummaryProps {
  subtotal: number
  discount?: number
  shipping?: number
  showCheckoutButton?: boolean
}

export function OrderSummary({ subtotal, discount = 0, shipping = 0, showCheckoutButton = true }: OrderSummaryProps) {
  const total = subtotal - discount + shipping

  return (
    <div className="rounded-xl bg-card p-4 shadow-sm">
      <h3 className="mb-4 font-semibold">Order Summary</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-success">
            <span>Discount</span>
            <span>-${discount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted-foreground">Shipping</span>
          <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
        </div>
      </div>
      <Separator className="my-4" />
      <div className="flex justify-between text-lg font-bold">
        <span>Total</span>
        <span>${total.toFixed(2)}</span>
      </div>
      {showCheckoutButton && (
        <Button asChild size="lg" className="mt-4 w-full">
          <Link href="/checkout">Proceed to Checkout</Link>
        </Button>
      )}
    </div>
  )
}
