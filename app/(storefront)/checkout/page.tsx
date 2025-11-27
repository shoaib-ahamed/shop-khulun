"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { ArrowLeft, MapPin, Store, CreditCard, Banknote, Smartphone, ChevronRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useCart } from "@/context/cart-context"
import { cn } from "@/lib/utils"

type DeliveryMethod = "delivery" | "pickup"
type PaymentMethod = "card" | "cash" | "mobile"

interface FormData {
  phone: string
  fullName: string
  address: string
  city: string
  notes: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, totalPrice, totalItems, clearCart } = useCart()

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("delivery")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Partial<FormData>>({})
  const [formData, setFormData] = useState<FormData>({
    phone: "",
    fullName: "",
    address: "",
    city: "",
    notes: "",
  })

  const shippingCost = deliveryMethod === "delivery" ? (totalPrice >= 50 ? 0 : 5.99) : 0
  const total = totalPrice + shippingCost

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = () => {
    const newErrors: Partial<FormData> = {}

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required"
    } else if (!/^\+?[\d\s-]{10,}$/.test(formData.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Enter a valid phone number"
    }

    if (deliveryMethod === "delivery") {
      if (!formData.fullName.trim()) {
        newErrors.fullName = "Full name is required"
      }
      if (!formData.address.trim()) {
        newErrors.address = "Address is required"
      }
      if (!formData.city.trim()) {
        newErrors.city = "City is required"
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)

    // Simulate order processing
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Generate order ID
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`

    // Clear cart and redirect to confirmation
    clearCart()
    router.push(`/checkout/confirmation?orderId=${orderId}`)
  }

  if (items.length === 0) {
    router.push("/cart")
    return null
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center border-b border-border bg-background px-4">
        <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="ml-2 text-lg font-semibold">Checkout</h1>
      </header>

      <main className="px-4 py-4 md:px-6">
        <div className="mx-auto max-w-2xl space-y-6">
          {/* Phone Number */}
          <section className="rounded-xl bg-card p-4 shadow-sm">
            <h2 className="mb-3 font-semibold">Contact Information</h2>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={formData.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className={cn(errors.phone && "border-destructive")}
              />
              {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
              <p className="text-xs text-muted-foreground">We&apos;ll send order updates via SMS</p>
            </div>
          </section>

          {/* Delivery Method */}
          <section className="rounded-xl bg-card p-4 shadow-sm">
            <h2 className="mb-3 font-semibold">Delivery Method</h2>
            <RadioGroup
              value={deliveryMethod}
              onValueChange={(v) => setDeliveryMethod(v as DeliveryMethod)}
              className="grid grid-cols-2 gap-3"
            >
              <label
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors",
                  deliveryMethod === "delivery"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/50",
                )}
              >
                <RadioGroupItem value="delivery" className="sr-only" />
                <MapPin
                  className={cn("h-6 w-6", deliveryMethod === "delivery" ? "text-primary" : "text-muted-foreground")}
                />
                <span className="text-sm font-medium">Delivery</span>
                <span className="text-xs text-muted-foreground">{totalPrice >= 50 ? "Free" : "$5.99"}</span>
              </label>
              <label
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors",
                  deliveryMethod === "pickup"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/50",
                )}
              >
                <RadioGroupItem value="pickup" className="sr-only" />
                <Store
                  className={cn("h-6 w-6", deliveryMethod === "pickup" ? "text-primary" : "text-muted-foreground")}
                />
                <span className="text-sm font-medium">Pickup</span>
                <span className="text-xs text-muted-foreground">Free</span>
              </label>
            </RadioGroup>
          </section>

          {/* Address Form (for delivery) */}
          {deliveryMethod === "delivery" && (
            <section className="rounded-xl bg-card p-4 shadow-sm">
              <h2 className="mb-3 font-semibold">Delivery Address</h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    placeholder="John Doe"
                    value={formData.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    className={cn(errors.fullName && "border-destructive")}
                  />
                  {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    placeholder="123 Main Street, Apt 4B"
                    value={formData.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className={cn(errors.address && "border-destructive")}
                  />
                  {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    placeholder="New York"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    className={cn(errors.city && "border-destructive")}
                  />
                  {errors.city && <p className="text-sm text-destructive">{errors.city}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Delivery Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Ring doorbell, leave at door, etc."
                    value={formData.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Pickup Location (for pickup) */}
          {deliveryMethod === "pickup" && (
            <section className="rounded-xl bg-card p-4 shadow-sm">
              <h2 className="mb-3 font-semibold">Pickup Location</h2>
              <div className="rounded-lg border border-border p-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Store className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">ShopKhulen Store</p>
                    <p className="text-sm text-muted-foreground">123 Commerce Street, Downtown</p>
                    <p className="mt-1 text-xs text-muted-foreground">Open: Mon-Sat 9AM-8PM, Sun 10AM-6PM</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Payment Method */}
          <section className="rounded-xl bg-card p-4 shadow-sm">
            <h2 className="mb-3 font-semibold">Payment Method</h2>
            <RadioGroup
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
              className="space-y-2"
            >
              <label
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 transition-colors",
                  paymentMethod === "card"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/50",
                )}
              >
                <RadioGroupItem value="card" className="sr-only" />
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full",
                    paymentMethod === "card" ? "bg-primary/10" : "bg-muted",
                  )}
                >
                  <CreditCard
                    className={cn("h-5 w-5", paymentMethod === "card" ? "text-primary" : "text-muted-foreground")}
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Credit/Debit Card</p>
                  <p className="text-xs text-muted-foreground">Visa, Mastercard, Amex</p>
                </div>
              </label>

              <label
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 transition-colors",
                  paymentMethod === "mobile"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/50",
                )}
              >
                <RadioGroupItem value="mobile" className="sr-only" />
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full",
                    paymentMethod === "mobile" ? "bg-primary/10" : "bg-muted",
                  )}
                >
                  <Smartphone
                    className={cn("h-5 w-5", paymentMethod === "mobile" ? "text-primary" : "text-muted-foreground")}
                  />
                </div>
                <div className="flex-1">
                  <p className="font-medium">Mobile Payment</p>
                  <p className="text-xs text-muted-foreground">Apple Pay, Google Pay</p>
                </div>
              </label>

              {deliveryMethod === "pickup" && (
                <label
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 transition-colors",
                    paymentMethod === "cash"
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-muted-foreground/50",
                  )}
                >
                  <RadioGroupItem value="cash" className="sr-only" />
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full",
                      paymentMethod === "cash" ? "bg-primary/10" : "bg-muted",
                    )}
                  >
                    <Banknote
                      className={cn("h-5 w-5", paymentMethod === "cash" ? "text-primary" : "text-muted-foreground")}
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Cash on Pickup</p>
                    <p className="text-xs text-muted-foreground">Pay when you collect</p>
                  </div>
                </label>
              )}
            </RadioGroup>
          </section>

          {/* Order Summary */}
          <section className="rounded-xl bg-card p-4 shadow-sm">
            <Sheet>
              <SheetTrigger asChild>
                <button className="flex w-full items-center justify-between">
                  <h2 className="font-semibold">
                    Order Summary ({totalItems} {totalItems === 1 ? "item" : "items"})
                  </h2>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </button>
              </SheetTrigger>
              <SheetContent side="bottom" className="h-[70vh]">
                <SheetHeader>
                  <SheetTitle>Order Items</SheetTitle>
                </SheetHeader>
                <div className="mt-4 space-y-3 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.product.id} className="flex gap-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                        <Image
                          src={item.product.image || "/placeholder.svg"}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <div className="flex-1">
                        <p className="line-clamp-1 text-sm font-medium">{item.product.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium">${(item.product.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </SheetContent>
            </Sheet>

            <Separator className="my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{shippingCost === 0 ? "Free" : `$${shippingCost.toFixed(2)}`}</span>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </section>
        </div>
      </main>

      {/* Sticky Place Order Button */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-card p-4">
        <div className="mx-auto max-w-2xl">
          <Button size="lg" className="w-full gap-2" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>Place Order - ${total.toFixed(2)}</>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
