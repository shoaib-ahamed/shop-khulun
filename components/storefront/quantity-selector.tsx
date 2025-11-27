"use client"

import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface QuantitySelectorProps {
  value: number
  onChange: (value: number) => void
  max?: number
  min?: number
}

export function QuantitySelector({ value, onChange, max = 99, min = 1 }: QuantitySelectorProps) {
  const decrease = () => {
    if (value > min) onChange(value - 1)
  }

  const increase = () => {
    if (value < max) onChange(value + 1)
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10 shrink-0 bg-transparent"
        onClick={decrease}
        disabled={value <= min}
      >
        <Minus className="h-4 w-4" />
        <span className="sr-only">Decrease quantity</span>
      </Button>
      <div className="flex h-10 w-14 items-center justify-center rounded-md border border-border bg-background text-center font-medium">
        {value}
      </div>
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10 shrink-0 bg-transparent"
        onClick={increase}
        disabled={value >= max}
      >
        <Plus className="h-4 w-4" />
        <span className="sr-only">Increase quantity</span>
      </Button>
    </div>
  )
}
