"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { PartyPopper, Play, SkipForward, ArrowRight } from "lucide-react"
import type { StoreData } from "../onboarding-wizard"

interface CompleteStepProps {
  data: StoreData
}

function Confetti() {
  const [pieces, setPieces] = useState<Array<{ id: number; left: number; delay: number; color: string }>>([])

  useEffect(() => {
    const colors = ["#0d9488", "#14b8a6", "#2dd4bf", "#5eead4", "#99f6e4"]
    const newPieces = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))
    setPieces(newPieces)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece absolute w-3 h-3"
          style={{
            left: `${piece.left}%`,
            animationDelay: `${piece.delay}s`,
            backgroundColor: piece.color,
            borderRadius: Math.random() > 0.5 ? "50%" : "0",
          }}
        />
      ))}
    </div>
  )
}

export function CompleteStep({ data }: CompleteStepProps) {
  const router = useRouter()
  const [showConfetti, setShowConfetti] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 4000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-12 relative">
      {showConfetti && <Confetti />}

      <div className="max-w-lg w-full text-center space-y-8">
        {/* Success Icon */}
        <div className="relative mx-auto w-32 h-32">
          <div className="absolute inset-0 bg-primary/20 rounded-full animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center">
              <PartyPopper className="w-12 h-12 text-primary-foreground" />
            </div>
          </div>
        </div>

        {/* Success Message */}
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight">Your store is ready!</h1>
          <p className="text-xl text-muted-foreground">
            <span className="text-primary font-semibold">{data.subdomain}.zatiq.com</span> is now live
          </p>
        </div>

        {/* Store Summary */}
        <div className="p-6 bg-card rounded-2xl border border-border text-left space-y-3">
          <h3 className="font-semibold text-foreground">Store Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Store Name</p>
              <p className="font-medium text-foreground">{data.storeName || "Your Store"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Store Type</p>
              <p className="font-medium text-foreground capitalize">{data.storeType || "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Contact</p>
              <p className="font-medium text-foreground">{data.phone || "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Payment Methods</p>
              <p className="font-medium text-foreground">
                {Object.entries(data.paymentMethods).filter(([, enabled]) => enabled).length} enabled
              </p>
            </div>
          </div>
        </div>

        {/* Tutorial Video Placeholder */}
        <div className="relative aspect-video bg-secondary rounded-2xl overflow-hidden border border-border">
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-primary/90 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary transition-colors">
              <Play className="w-8 h-8 text-primary-foreground ml-1" />
            </div>
            <p className="text-sm text-muted-foreground mt-4">Watch the quick start tutorial</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button size="lg" className="w-full h-14 text-lg rounded-xl" onClick={() => router.push("/dashboard")}>
            Go to Dashboard
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>

          <div className="flex gap-4">
            <Button variant="outline" className="flex-1 h-12 bg-transparent">
              <SkipForward className="w-4 h-4 mr-2" />
              Skip Tour
            </Button>
            <Button variant="secondary" className="flex-1 h-12">
              <Play className="w-4 h-4 mr-2" />
              Take Tour
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
