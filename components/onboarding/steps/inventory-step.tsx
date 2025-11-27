"use client"

import { Button } from "@/components/ui/button"
import { ProgressBar } from "../progress-bar"
import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  Upload,
  Clock,
  ShoppingCart,
  UtensilsCrossed,
  Pill,
  Shirt,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { StoreData } from "../onboarding-wizard"

interface InventoryStepProps {
  data: StoreData
  onUpdate: (data: Partial<StoreData>) => void
  onNext: () => void
  onBack: () => void
}

const inventoryOptions = [
  {
    id: "templates",
    title: "Start with Templates",
    description: "Quick start with pre-built product categories",
    icon: LayoutGrid,
  },
  {
    id: "import",
    title: "Import from Excel",
    description: "Upload your product list from a spreadsheet",
    icon: Upload,
  },
  {
    id: "later",
    title: "Add Manually Later",
    description: "Skip for now and add products from dashboard",
    icon: Clock,
  },
]

const templateCategories = [
  { id: "grocery", label: "Grocery", icon: ShoppingCart },
  { id: "restaurant", label: "Restaurant", icon: UtensilsCrossed },
  { id: "pharmacy", label: "Pharmacy", icon: Pill },
  { id: "clothing", label: "Clothing", icon: Shirt },
]

export function InventoryStep({ data, onUpdate, onNext, onBack }: InventoryStepProps) {
  const handleOptionSelect = (optionId: string) => {
    onUpdate({ inventoryMethod: optionId })
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header with Progress */}
      <div className="border-b border-border bg-card px-4 py-6 md:px-8">
        <div className="max-w-2xl mx-auto">
          <ProgressBar currentStep={3} totalSteps={5} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-lg w-full space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Initial Inventory</h2>
            <p className="text-muted-foreground">How would you like to add products?</p>
          </div>

          <div className="space-y-4">
            {inventoryOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => handleOptionSelect(option.id)}
                className={cn(
                  "w-full p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-start gap-4",
                  data.inventoryMethod === option.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/50",
                )}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                    data.inventoryMethod === option.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground",
                  )}
                >
                  <option.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{option.title}</h3>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Template Categories (shown when templates is selected) */}
          {data.inventoryMethod === "templates" && (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-300">
              <p className="text-sm font-medium text-foreground">Choose a category template:</p>
              <div className="grid grid-cols-2 gap-3">
                {templateCategories.map((category) => (
                  <button
                    key={category.id}
                    className="p-4 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors text-center group"
                  >
                    <div className="w-12 h-12 mx-auto mb-2 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <category.icon className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{category.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Upload Zone (shown when import is selected) */}
          {data.inventoryMethod === "import" && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                <p className="font-medium text-foreground">Drop your Excel file here</p>
                <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
                <p className="text-xs text-muted-foreground mt-4">Supports .xlsx, .xls, .csv</p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={onBack} className="flex-1 h-12 bg-transparent">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button onClick={onNext} className="flex-1 h-12">
              {data.inventoryMethod === "later" ? "Skip" : "Continue"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
