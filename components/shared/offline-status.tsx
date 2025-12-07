"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Wifi, WifiOff, Clock, CheckCircle2, XCircle, RefreshCw, ChevronDown, ChevronUp } from "lucide-react"

interface QueueItem {
  id: string
  action: string
  timestamp: Date
  status: "pending" | "syncing" | "completed" | "failed"
  retries: number
}

export function OfflineSyncStatus() {
  const [isOnline, setIsOnline] = React.useState(true)
  const [isExpanded, setIsExpanded] = React.useState(false)
  const [queue, setQueue] = React.useState<QueueItem[]>([])

  React.useEffect(() => {
    // Initialize mock data on client side to avoid hydration mismatch
    setQueue([
      {
        id: "1",
        action: "Update Product #12345",
        timestamp: new Date(Date.now() - 120000),
        status: "completed",
        retries: 0,
      },
      {
        id: "2",
        action: "Create Order #67890",
        timestamp: new Date(Date.now() - 60000),
        status: "syncing",
        retries: 0,
      },
      {
        id: "3",
        action: "Delete Customer #24680",
        timestamp: new Date(),
        status: "pending",
        retries: 0,
      },
    ])
  }, [])

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    setIsOnline(navigator.onLine)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const pendingCount = queue.filter((item) => item.status === "pending" || item.status === "syncing").length
  const failedCount = queue.filter((item) => item.status === "failed").length

  const handleRetry = (id: string) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: "syncing" as const, retries: item.retries + 1 } : item)),
    )
  }

  const statusIcons = {
    pending: <Clock className="h-4 w-4 text-orange-500" />,
    syncing: <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />,
    completed: <CheckCircle2 className="h-4 w-4 text-green-500" />,
    failed: <XCircle className="h-4 w-4 text-red-500" />,
  }

  if (isOnline && pendingCount === 0 && failedCount === 0) {
    return null
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 md:left-auto md:bottom-4 md:right-4 md:w-96">
      <Card className="shadow-lg">
        <CardContent className="p-4">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex w-full items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              {isOnline ? <Wifi className="h-5 w-5 text-green-500" /> : <WifiOff className="h-5 w-5 text-red-500" />}
              <div>
                <h3 className="font-semibold">{isOnline ? "সংযুক্ত (Connected)" : "অফলাইন (Offline)"}</h3>
                <p className="text-xs text-muted-foreground">
                  {pendingCount > 0 && `${pendingCount} অপেক্ষমাণ (pending)`}
                  {pendingCount > 0 && failedCount > 0 && ", "}
                  {failedCount > 0 && `${failedCount} ব্যর্থ (failed)`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {pendingCount > 0 && <Badge variant="secondary">{pendingCount}</Badge>}
              {failedCount > 0 && <Badge variant="destructive">{failedCount}</Badge>}
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
            </div>
          </button>

          {isExpanded && (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">সিঙ্ক সারি (Sync Queue)</h4>
                <Button size="sm" variant="outline" onClick={() => setQueue([])}>
                  সব পরিষ্কার করুন (Clear All)
                </Button>
              </div>

              <div className="max-h-64 space-y-2 overflow-y-auto">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center justify-between rounded-lg border border-border p-3",
                      item.status === "failed" && "border-red-500/50 bg-red-500/5",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {statusIcons[item.status]}
                      <div>
                        <p className="text-sm font-medium">{item.action}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.timestamp.toLocaleTimeString("bn-BD")}
                          {item.retries > 0 && ` • পুনঃপ্রচেষ্টা (Retry) ${item.retries}`}
                        </p>
                      </div>
                    </div>
                    {item.status === "failed" && (
                      <Button size="sm" variant="outline" onClick={() => handleRetry(item.id)}>
                        পুনঃচেষ্টা (Retry)
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {!isOnline && (
                <div className="mt-2 rounded-lg bg-orange-500/10 p-3 text-xs text-orange-600 dark:text-orange-400">
                  আপনার পরিবর্তনগুলি স্থানীয়ভাবে সংরক্ষিত এবং সংযোগ পুনরুদ্ধার হলে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।
                  <br />
                  (Your changes are saved locally and will sync automatically when connection is restored.)
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
