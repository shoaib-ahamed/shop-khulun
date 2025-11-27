"use client"

import { useState } from "react"
import { Tag, Check, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PromoCodeInputProps {
  onApply: (code: string, discount: number) => void
  appliedCode?: string | null
  onRemove: () => void
}

// Demo promo codes
const PROMO_CODES: Record<string, number> = {
  SAVE10: 10,
  WELCOME20: 20,
  SPECIAL15: 15,
}

export function PromoCodeInput({ onApply, appliedCode, onRemove }: PromoCodeInputProps) {
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isValidating, setIsValidating] = useState(false)

  const handleApply = () => {
    if (!code.trim()) return

    setIsValidating(true)
    setError(null)

    // Simulate API call
    setTimeout(() => {
      const upperCode = code.toUpperCase().trim()
      const discount = PROMO_CODES[upperCode]

      if (discount) {
        onApply(upperCode, discount)
        setCode("")
      } else {
        setError("Invalid promo code")
      }
      setIsValidating(false)
    }, 500)
  }

  if (appliedCode) {
    return (
      <div className="flex items-center justify-between rounded-lg bg-success/10 px-3 py-2">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-success" />
          <span className="text-sm font-medium">{appliedCode} applied</span>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onRemove}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Promo code"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setError(null)
            }}
            className={cn("pl-9", error && "border-destructive")}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleApply()
            }}
          />
        </div>
        <Button variant="outline" onClick={handleApply} disabled={isValidating || !code.trim()}>
          {isValidating ? "..." : "Apply"}
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">Try: SAVE10, WELCOME20, or SPECIAL15</p>
    </div>
  )
}
