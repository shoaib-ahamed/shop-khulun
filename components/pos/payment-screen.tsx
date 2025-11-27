"use client"

import { useState } from "react"
import { usePOSStore } from "@/lib/pos-store"
import { useCreatePOSSale } from "@/hooks/queries/usePOS"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { ArrowLeft, Banknote, Check, QrCode, Loader2 } from "lucide-react"

const quickAmounts = [50, 100, 500, 1000, 2000]
const numpadKeys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]
const bengaliNums: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
}

export function PaymentScreen() {
  const {
    language,
    pendingPayment,
    cart,
    getSubtotal,
    getTax,
    cartDiscount,
    getTotal,
    setCurrentScreen,
    completePayment,
  } = usePOSStore()

  const createSale = useCreatePOSSale()

  const [receivedAmount, setReceivedAmount] = useState("")
  const [bkashPhone, setBkashPhone] = useState("")
  const [printReceipt, setPrintReceipt] = useState(true)
  const [useBengaliNums, setUseBengaliNums] = useState(false)

  const total = getTotal()
  const received = Number(receivedAmount) || 0
  const change = received - total

  const handleNumpadPress = (key: string) => {
    if (key === "C") {
      setReceivedAmount("")
    } else if (key === "⌫") {
      setReceivedAmount((prev) => prev.slice(0, -1))
    } else {
      setReceivedAmount((prev) => prev + key)
    }
  }

  const handleQuickAmount = (amount: number) => {
    setReceivedAmount(String(amount))
  }

  const handleComplete = async () => {
    if (!pendingPayment) return

    try {
      // Prepare sale data for API
      const saleData = {
        payment_method: pendingPayment.method,
        discount: cartDiscount,
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          price: item.product.price,
        })),
        // Add customer_id if available in store (not currently in store type but good to have)
      }

      // Create sale via API
      await createSale.mutateAsync(saleData)

      // Complete payment in store (clears cart)
      completePayment(pendingPayment.method === "cash" ? received : undefined)
    } catch (error) {
      console.error("Failed to complete sale:", error)
      // Ideally show error toast here
    }
  }

  const formatNumber = (num: number) => {
    if (!useBengaliNums) return num.toString()
    return num
      .toString()
      .split("")
      .map((d) => bengaliNums[d] || d)
      .join("")
  }

  if (!pendingPayment) return null

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setCurrentScreen("pos")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-bold">{language === "bn" ? "পেমেন্ট" : "Payment"}</h1>
      </header>

      <div className="flex-1 flex">
        {/* Order summary */}
        <div className="w-1/3 border-r border-border p-4 overflow-y-auto">
          <h2 className="font-semibold mb-3">{language === "bn" ? "অর্ডার সারাংশ" : "Order Summary"}</h2>

          <div className="space-y-2 mb-4">
            {cart.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="truncate flex-1">
                  {language === "bn" ? item.product.nameBn : item.product.name} x{item.quantity}
                </span>
                <span className="font-medium ml-2">৳{item.product.price * item.quantity - item.discount}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-3 space-y-1">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{language === "bn" ? "সাবটোটাল" : "Subtotal"}</span>
              <span>৳{getSubtotal()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{language === "bn" ? "ট্যাক্স" : "Tax"}</span>
              <span>৳{getTax()}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{language === "bn" ? "ডিসকাউন্ট" : "Discount"}</span>
                <span className="text-destructive">-৳{cartDiscount}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold pt-2 border-t border-border">
              <span>{language === "bn" ? "মোট" : "Total"}</span>
              <span className="text-primary">৳{total}</span>
            </div>
          </div>
        </div>

        {/* Payment input */}
        <div className="flex-1 p-4 flex flex-col">
          {pendingPayment.method === "cash" && (
            <>
              {/* Bengali numbers toggle */}
              <div className="flex items-center justify-end gap-2 mb-4">
                <label className="text-sm text-muted-foreground">
                  {language === "bn" ? "বাংলা সংখ্যা" : "Bengali Numbers"}
                </label>
                <Checkbox checked={useBengaliNums} onCheckedChange={(checked) => setUseBengaliNums(!!checked)} />
              </div>

              {/* Received amount display */}
              <div className="text-center mb-4">
                <label className="text-sm text-muted-foreground">
                  {language === "bn" ? "গ্রহণ করা পরিমাণ" : "Received Amount"}
                </label>
                <div className="text-4xl font-bold mt-1">৳{receivedAmount || "0"}</div>
              </div>

              {/* Quick amounts */}
              <div className="flex gap-2 justify-center mb-4">
                {quickAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickAmount(amount)}
                    className="px-4"
                  >
                    ৳{useBengaliNums ? formatNumber(amount) : amount}
                  </Button>
                ))}
              </div>

              {/* Numpad */}
              <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto mb-4">
                {numpadKeys.map((key) => (
                  <Button
                    key={key}
                    variant={key === "C" ? "destructive" : "secondary"}
                    className="h-14 text-xl font-semibold"
                    onClick={() => handleNumpadPress(key)}
                  >
                    {useBengaliNums && bengaliNums[key] ? bengaliNums[key] : key}
                  </Button>
                ))}
              </div>

              {/* Change display */}
              {received >= total && received > 0 && (
                <div className="bg-success/10 border border-success/30 rounded-lg p-4 text-center mb-4">
                  <p className="text-sm text-muted-foreground">{language === "bn" ? "ফেরত দিন" : "Change to Return"}</p>
                  <p className="text-3xl font-bold text-success">৳{change}</p>
                </div>
              )}
            </>
          )}

          {pendingPayment.method === "bkash" && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="bg-[#E2136E]/10 rounded-xl p-6 mb-4">
                <QrCode className="w-40 h-40 text-[#E2136E]" />
              </div>

              <p className="text-lg font-semibold mb-2 text-[#E2136E]">bKash Payment</p>

              <Input
                placeholder={language === "bn" ? "কাস্টমার ফোন নম্বর" : "Customer Phone Number"}
                value={bkashPhone}
                onChange={(e) => setBkashPhone(e.target.value)}
                className="max-w-xs mb-4"
              />

              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">
                  {language === "bn" ? "পেমেন্টের জন্য অপেক্ষা করছি..." : "Waiting for payment..."}
                </span>
              </div>
            </div>
          )}

          {pendingPayment.method === "card" && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="bg-muted rounded-xl p-6 mb-4">
                <Banknote className="w-20 h-20 text-muted-foreground" />
              </div>

              <p className="text-lg font-semibold mb-2">{language === "bn" ? "কার্ড পেমেন্ট" : "Card Payment"}</p>

              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">
                  {language === "bn" ? "কার্ড রিডারের জন্য অপেক্ষা করছি..." : "Waiting for card reader..."}
                </span>
              </div>
            </div>
          )}

          {/* Print receipt option */}
          <div className="flex items-center gap-2 justify-center mb-4">
            <Checkbox
              id="print-receipt"
              checked={printReceipt}
              onCheckedChange={(checked) => setPrintReceipt(!!checked)}
            />
            <label htmlFor="print-receipt" className="text-sm">
              {language === "bn" ? "রসিদ প্রিন্ট করুন" : "Print Receipt"}
            </label>
          </div>

          {/* Complete button */}
          <Button
            className="w-full h-14 text-lg font-bold bg-success hover:bg-success/90 text-success-foreground"
            onClick={handleComplete}
            disabled={
              createSale.isPending ||
              (pendingPayment.method === "cash" && received < total) ||
              (pendingPayment.method === "bkash" && !bkashPhone)
            }
          >
            {createSale.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Check className="w-5 h-5 mr-2" />}
            {language === "bn" ? "সম্পন্ন করুন" : "Complete Sale"}
          </Button>
        </div>
      </div>
    </div>
  )
}
