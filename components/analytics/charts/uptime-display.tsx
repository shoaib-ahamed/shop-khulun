"use client"

import { CheckCircle2 } from "lucide-react"

const uptimeData = {
  current: 99.98,
  last30Days: [
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    false,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
    true,
  ],
}

export function UptimeDisplay() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-8 w-8 text-success" />
        <div>
          <p className="text-3xl font-bold text-foreground">{uptimeData.current}%</p>
          <p className="text-sm text-muted-foreground">Current uptime</p>
        </div>
      </div>

      <div>
        <p className="text-xs text-muted-foreground mb-2">Last 30 days</p>
        <div className="flex gap-[3px]">
          {uptimeData.last30Days.map((up, i) => (
            <div
              key={i}
              className={`w-2 h-6 rounded-sm ${up ? "bg-success" : "bg-destructive"}`}
              title={`Day ${i + 1}: ${up ? "Operational" : "Incident"}`}
            />
          ))}
        </div>
      </div>

      <div className="pt-2 border-t border-border">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Incidents</span>
          <span className="text-foreground">1</span>
        </div>
        <div className="flex justify-between text-sm mt-1">
          <span className="text-muted-foreground">Avg response</span>
          <span className="text-foreground">124ms</span>
        </div>
      </div>
    </div>
  )
}
