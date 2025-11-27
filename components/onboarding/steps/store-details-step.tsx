"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ProgressBar } from "../progress-bar"
import { ArrowLeft, ArrowRight } from "lucide-react"
import type { StoreData } from "../onboarding-wizard"

interface StoreDetailsStepProps {
  data: StoreData
  onUpdate: (data: Partial<StoreData>) => void
  onNext: () => void
  onBack: () => void
}

const storeTypes = [
  { value: "grocery", label: "Grocery" },
  { value: "restaurant", label: "Restaurant" },
  { value: "pharmacy", label: "Pharmacy" },
  { value: "clothing", label: "Clothing" },
]

export function StoreDetailsStep({ data, onUpdate, onNext, onBack }: StoreDetailsStepProps) {
  const isValid = data.storeName && data.storeType && data.phone

  return (
    <div className="flex-1 flex flex-col">
      {/* Header with Progress */}
      <div className="border-b border-border bg-card px-4 py-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          <ProgressBar currentStep={1} totalSteps={5} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Store Details</h2>
            <p className="text-muted-foreground">Tell us about your business</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="storeName">Store Name *</Label>
              <Input
                id="storeName"
                placeholder="My Awesome Store"
                value={data.storeName}
                onChange={(e) => onUpdate({ storeName: e.target.value })}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeType">Store Type *</Label>
              <Select value={data.storeType} onValueChange={(value) => onUpdate({ storeType: value })}>
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select a store type" />
                </SelectTrigger>
                <SelectContent>
                  {storeTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number (Primary) *</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+880 1XXX-XXXXXX"
                value={data.phone}
                onChange={(e) => onUpdate({ phone: e.target.value })}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email (Optional)</Label>
              <Input
                id="email"
                type="email"
                placeholder="store@example.com"
                value={data.email}
                onChange={(e) => onUpdate({ email: e.target.value })}
                className="h-12"
              />
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={onBack} className="flex-1 h-12 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button onClick={onNext} disabled={!isValid} className="flex-1 h-12">
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
