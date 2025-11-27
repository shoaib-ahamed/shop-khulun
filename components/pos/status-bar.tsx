"use client"

import { usePOSStore } from "@/lib/pos-store"
import { Wifi, WifiOff, Volume2, VolumeX, Globe, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

export function StatusBar() {
  const { language, setLanguage, soundEnabled, toggleSound, isOffline, unsyncedOrders, currentSession } = usePOSStore()

  return (
    <>
      {/* Offline indicator */}
      {isOffline && (
        <div className="bg-destructive text-destructive-foreground px-4 py-1.5 text-center text-sm font-medium">
          <WifiOff className="inline-block w-4 h-4 mr-2" />
          {language === "bn" ? "অফলাইন মোড" : "Offline Mode"}
          {unsyncedOrders > 0 && (
            <span className="ml-2">
              ({unsyncedOrders} {language === "bn" ? "টি অর্ডার সিঙ্ক হয়নি" : "orders unsynced"})
            </span>
          )}
        </div>
      )}

      {/* Main status bar */}
      <header className="bg-card border-b border-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-primary">Shop Khulen</h1>
          {currentSession && (
            <span className="text-xs bg-success/10 text-success px-2 py-0.5 rounded-full">
              {language === "bn" ? "রেজিস্টার খোলা" : "Register Open"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Sync indicator */}
          {unsyncedOrders > 0 && !isOffline && (
            <Button variant="ghost" size="sm" className="text-warning">
              <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
              {unsyncedOrders}
            </Button>
          )}

          {/* Connection status */}
          <Button variant="ghost" size="icon" className="h-8 w-8">
            {isOffline ? <WifiOff className="w-4 h-4 text-destructive" /> : <Wifi className="w-4 h-4 text-success" />}
          </Button>

          {/* Sound toggle */}
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleSound}>
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-muted-foreground" />}
          </Button>

          {/* Language toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLanguage(language === "en" ? "bn" : "en")}
            className="font-medium"
          >
            <Globe className="w-4 h-4 mr-1" />
            {language === "en" ? "বাংলা" : "ENG"}
          </Button>
        </div>
      </header>
    </>
  )
}
