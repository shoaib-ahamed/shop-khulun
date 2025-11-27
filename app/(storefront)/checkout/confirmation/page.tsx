"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, Package, MessageCircle, Home } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ConfirmationPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId") || "ORD-XXXXX"

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8">
      <div className="mx-auto max-w-md text-center">
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-success/10">
              <CheckCircle2 className="h-12 w-12 text-success" />
            </div>
            <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Package className="h-4 w-4" />
            </div>
          </div>
        </div>

        {/* Title */}
        <h1 className="mb-2 text-2xl font-bold">Order Confirmed!</h1>
        <p className="mb-6 text-muted-foreground">
          Thank you for your order. We&apos;ve received your order and will begin processing it soon.
        </p>

        {/* Order ID */}
        <div className="mb-8 rounded-xl bg-card p-4 shadow-sm">
          <p className="mb-1 text-sm text-muted-foreground">Order ID</p>
          <p className="text-lg font-bold">{orderId}</p>
        </div>

        {/* Next Steps */}
        <div className="mb-8 space-y-3 text-left">
          <h2 className="font-semibold">What&apos;s Next?</h2>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>1. You&apos;ll receive an SMS confirmation shortly</p>
            <p>2. We&apos;ll notify you when your order ships</p>
            <p>3. Track your order via the link in your SMS</p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button asChild size="lg" className="w-full gap-2">
            <Link href="/">
              <Home className="h-5 w-5" />
              Continue Shopping
            </Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="w-full gap-2 bg-transparent"
            onClick={() => {
              const message = `Hi! I just placed an order (${orderId}). Can you help me with updates?`
              window.open(`https://wa.me/1234567890?text=${encodeURIComponent(message)}`, "_blank")
            }}
          >
            <MessageCircle className="h-5 w-5" />
            Contact Support
          </Button>
        </div>
      </div>
    </div>
  )
}
