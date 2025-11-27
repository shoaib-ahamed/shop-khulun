"use client"

import { usePOSStore } from "@/lib/pos-store"
import { Button } from "@/components/ui/button"
import { Receipt, Wallet, LayoutGrid } from "lucide-react"
import { cn } from "@/lib/utils"

export function Navigation() {
  const { language, currentScreen, setCurrentScreen } = usePOSStore()

  const navItems = [
    { id: "pos", icon: LayoutGrid, label: "POS", labelBn: "পস" },
    { id: "orders", icon: Receipt, label: "Orders", labelBn: "অর্ডার" },
    { id: "cash", icon: Wallet, label: "Cash", labelBn: "ক্যাশ" },
  ] as const

  return (
    <nav className="bg-card border-t border-border flex">
      {navItems.map((item) => (
        <Button
          key={item.id}
          variant="ghost"
          className={cn(
            "flex-1 h-14 rounded-none flex-col gap-1",
            currentScreen === item.id && "bg-primary/10 text-primary",
          )}
          onClick={() => setCurrentScreen(item.id)}
        >
          <item.icon className="w-5 h-5" />
          <span className="text-xs">{language === "bn" ? item.labelBn : item.label}</span>
        </Button>
      ))}
    </nav>
  )
}
