"use client"

import { Button } from "@/components/ui/button"
import { Store, ShoppingBag, CreditCard, Truck } from "lucide-react"

interface WelcomeStepProps {
  onNext: () => void
}

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-12">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Animated Illustration */}
        <div className="relative mx-auto w-48 h-48">
          <div className="absolute inset-0 bg-primary/10 rounded-full animate-pulse" />
          <div className="absolute inset-4 bg-primary/20 rounded-full animate-float" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative">
              <Store className="w-20 h-20 text-primary animate-float" style={{ animationDelay: "0.5s" }} />
              <ShoppingBag
                className="w-8 h-8 text-primary/70 absolute -top-2 -right-4 animate-float"
                style={{ animationDelay: "0.2s" }}
              />
              <CreditCard
                className="w-8 h-8 text-primary/70 absolute -bottom-2 -left-4 animate-float"
                style={{ animationDelay: "0.8s" }}
              />
              <Truck
                className="w-8 h-8 text-primary/70 absolute top-1/2 -right-8 animate-float"
                style={{ animationDelay: "1s" }}
              />
            </div>
          </div>
        </div>

        {/* Welcome Text */}
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight text-balance">
            Welcome to <span className="text-primary">Shop-Khulen</span>
          </h1>
          <p className="text-xl text-muted-foreground text-pretty">{"Let's set up your store in 5 minutes"}</p>
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-3 gap-4 py-6">
          <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Store className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Easy Setup</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Payments</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-card border border-border">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Truck className="w-5 h-5 text-primary" />
            </div>
            <span className="text-sm font-medium text-foreground">Delivery</span>
          </div>
        </div>

        {/* CTA Button */}
        <Button onClick={onNext} size="lg" className="w-full max-w-xs text-lg h-14 rounded-xl">
          Get Started
        </Button>
      </div>
    </div>
  )
}
