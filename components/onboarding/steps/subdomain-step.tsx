"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ProgressBar } from "../progress-bar"
import { ArrowLeft, ArrowRight, Check, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { StoreData } from "../onboarding-wizard"

interface SubdomainStepProps {
  data: StoreData
  onUpdate: (data: Partial<StoreData>) => void
  onNext: () => void
  onBack: () => void
}

// Simulated taken subdomains
const takenSubdomains = ["store", "shop", "mystore", "demo", "test"]

export function SubdomainStep({ data, onUpdate, onNext, onBack }: SubdomainStepProps) {
  const [isChecking, setIsChecking] = useState(false)
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null)
  const [suggestions, setSuggestions] = useState<string[]>([])

  const checkAvailability = async (subdomain: string) => {
    if (!subdomain) {
      setIsAvailable(null)
      setSuggestions([])
      return
    }

    setIsChecking(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500))

    const available = !takenSubdomains.includes(subdomain.toLowerCase())
    setIsAvailable(available)

    if (!available) {
      setSuggestions([`${subdomain}1`, `${subdomain}-store`, `my${subdomain}`, `${subdomain}bd`])
    } else {
      setSuggestions([])
    }

    setIsChecking(false)
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (data.subdomain) {
        checkAvailability(data.subdomain)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [data.subdomain])

  const handleSubdomainChange = (value: string) => {
    const sanitized = value.toLowerCase().replace(/[^a-z0-9-]/g, "")
    onUpdate({ subdomain: sanitized })
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header with Progress */}
      <div className="border-b border-border bg-card px-4 py-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          <ProgressBar currentStep={2} totalSteps={5} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Choose Your Subdomain</h2>
            <p className="text-muted-foreground">This will be your store&apos;s web address</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="subdomain">Subdomain</Label>
              <div className="relative">
                <Input
                  id="subdomain"
                  placeholder="yourstore"
                  value={data.subdomain}
                  onChange={(e) => handleSubdomainChange(e.target.value)}
                  className={cn(
                    "h-12 pr-10",
                    isAvailable === true && "border-green-500 focus-visible:ring-green-500",
                    isAvailable === false && "border-destructive focus-visible:ring-destructive",
                  )}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {isChecking && <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />}
                  {!isChecking && isAvailable === true && <Check className="w-5 h-5 text-green-500" />}
                  {!isChecking && isAvailable === false && <X className="w-5 h-5 text-destructive" />}
                </div>
              </div>
            </div>

            {/* Preview */}
            <div className="p-4 bg-secondary rounded-xl">
              <p className="text-sm text-muted-foreground mb-1">Your store will be available at:</p>
              <p className="text-lg font-medium text-foreground">
                <span className="text-primary">{data.subdomain || "yourstore"}</span>
                <span className="text-muted-foreground">.zatiq.com</span>
              </p>
            </div>

            {/* Availability Status */}
            {isAvailable === true && data.subdomain && (
              <p className="text-sm text-green-600 flex items-center gap-2">
                <Check className="w-4 h-4" />
                Great! This subdomain is available
              </p>
            )}

            {isAvailable === false && (
              <div className="space-y-3">
                <p className="text-sm text-destructive flex items-center gap-2">
                  <X className="w-4 h-4" />
                  This subdomain is taken
                </p>
                {suggestions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Try one of these:</p>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((suggestion) => (
                        <Button
                          key={suggestion}
                          variant="outline"
                          size="sm"
                          onClick={() => handleSubdomainChange(suggestion)}
                          className="rounded-full"
                        >
                          {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={onBack} className="flex-1 h-12 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button onClick={onNext} disabled={!data.subdomain || !isAvailable} className="flex-1 h-12">
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
