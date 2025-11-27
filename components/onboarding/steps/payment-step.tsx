"use client"

import { Button } from "@/components/ui/button"
import { ProgressBar } from "../progress-bar"
import { ArrowLeft, ArrowRight, Banknote, Smartphone, CreditCard, Building2, Check, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import type { StoreData } from "../onboarding-wizard"

interface PaymentStepProps {
  data: StoreData
  onUpdate: (data: Partial<StoreData>) => void
  onNext: () => void
  onBack: () => void
  isSubmitting?: boolean
}

const paymentMethods = [
  {
    id: "cash" as const,
    name: "Cash on Delivery",
    description: "Accept cash payments on delivery",
    icon: Banknote,
    requiresConnect: false,
  },
  {
    id: "bkash" as const,
    name: "bKash",
    description: "Mobile financial services",
    icon: Smartphone,
    requiresConnect: true,
  },
  {
    id: "card" as const,
    name: "Credit/Debit Card",
    description: "Accept Visa, Mastercard, and more",
    icon: CreditCard,
    requiresConnect: true,
  },
  {
    id: "bankTransfer" as const,
    name: "Bank Transfer",
    description: "Direct bank transfers",
    icon: Building2,
    requiresConnect: true,
  },
]

export function PaymentStep({ data, onUpdate, onNext, onBack, isSubmitting = false }: PaymentStepProps) {
  const togglePaymentMethod = (methodId: keyof StoreData["paymentMethods"]) => {
    onUpdate({
      paymentMethods: {
        ...data.paymentMethods,
        [methodId]: !data.paymentMethods[methodId],
      },
    })
  }

  const hasAtLeastOne = Object.values(data.paymentMethods).some(Boolean)

  return (
    <div className="flex-1 flex flex-col">
      {/* Header with Progress */}
      <div className="border-b border-border bg-card px-4 py-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          <ProgressBar currentStep={4} totalSteps={5} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-lg w-full space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Payment Setup</h2>
            <p className="text-muted-foreground">Enable payment methods for your store</p>
          </div>

          <div className="space-y-4">
            {paymentMethods.map((method) => {
              const isEnabled = data.paymentMethods[method.id]
              return (
                <div
                  key={method.id}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all duration-200",
                    isEnabled ? "border-primary bg-primary/5" : "border-border bg-card",
                  )}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => togglePaymentMethod(method.id)}
                      className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                        isEnabled ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                      )}
                    >
                      {isEnabled ? <Check className="w-6 h-6" /> : <method.icon className="w-6 h-6" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-foreground">{method.name}</h3>
                        <button
                          onClick={() => togglePaymentMethod(method.id)}
                          className={cn(
                            "px-3 py-1 text-sm rounded-full transition-colors",
                            isEnabled
                              ? "bg-primary/10 text-primary"
                              : "bg-secondary text-muted-foreground hover:bg-secondary/80",
                          )}
                        >
                          {isEnabled ? "Enabled" : "Enable"}
                        </button>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{method.description}</p>

                      {/* Connect Account Button (shown when enabled and requires connection) */}
                      {isEnabled && method.requiresConnect && (
                        <Button variant="outline" size="sm" className="mt-3 text-xs h-8 bg-transparent">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Connect Account
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {!hasAtLeastOne && (
            <p className="text-sm text-destructive text-center">Please enable at least one payment method</p>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={onBack} className="flex-1 h-12 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button onClick={onNext} disabled={!hasAtLeastOne || isSubmitting} className="flex-1 h-12">
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span> Creating Store...
                </>
              ) : (
                <>
                  Complete Setup
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
