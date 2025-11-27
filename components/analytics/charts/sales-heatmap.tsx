"use client"

import { cn } from "@/lib/utils"

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const hours = Array.from({ length: 24 }, (_, i) => i)

const heatmapData = days.map((day) => hours.map(() => Math.floor(Math.random() * 100)))

function getColor(value: number) {
  if (value < 20) return "bg-primary/10"
  if (value < 40) return "bg-primary/30"
  if (value < 60) return "bg-primary/50"
  if (value < 80) return "bg-primary/70"
  return "bg-primary"
}

export function SalesHeatmap() {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[600px]">
        <div className="flex gap-1 mb-2 ml-12">
          {hours
            .filter((_, i) => i % 3 === 0)
            .map((hour) => (
              <div key={hour} className="text-xs text-muted-foreground" style={{ width: "36px" }}>
                {hour}:00
              </div>
            ))}
        </div>
        {days.map((day, dayIndex) => (
          <div key={day} className="flex items-center gap-1 mb-1">
            <span className="text-xs text-muted-foreground w-10">{day}</span>
            <div className="flex gap-[2px]">
              {heatmapData[dayIndex].map((value, hourIndex) => (
                <div
                  key={hourIndex}
                  className={cn(
                    "w-3 h-6 rounded-sm transition-colors cursor-pointer hover:ring-1 hover:ring-foreground/20",
                    getColor(value),
                  )}
                  title={`${day} ${hourIndex}:00 - ${value} sales`}
                />
              ))}
            </div>
          </div>
        ))}
        <div className="flex items-center justify-end gap-2 mt-4">
          <span className="text-xs text-muted-foreground">Low</span>
          <div className="flex gap-[2px]">
            {[10, 30, 50, 70, 90].map((value) => (
              <div key={value} className={cn("w-4 h-4 rounded-sm", getColor(value))} />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">High</span>
        </div>
      </div>
    </div>
  )
}
