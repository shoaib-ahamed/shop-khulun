"use client"

import { cn } from "@/lib/utils"

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
const cohortData = [
  [100, 85, 72, 65, 58, 52],
  [100, 82, 68, 61, 54, null],
  [100, 88, 75, 67, null, null],
  [100, 79, 69, null, null, null],
  [100, 84, null, null, null, null],
  [100, null, null, null, null, null],
]

function getColor(value: number | null) {
  if (value === null) return "bg-muted/20"
  if (value >= 80) return "bg-success/80"
  if (value >= 60) return "bg-success/50"
  if (value >= 40) return "bg-warning/50"
  return "bg-destructive/50"
}

export function RetentionCohortChart() {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[500px]">
        <div className="flex gap-2 mb-2 ml-16">
          {months.map((month, i) => (
            <div key={month} className="w-14 text-center text-xs text-muted-foreground">
              Month {i}
            </div>
          ))}
        </div>
        {cohortData.map((row, rowIndex) => (
          <div key={rowIndex} className="flex items-center gap-2 mb-2">
            <span className="text-xs text-muted-foreground w-14">{months[rowIndex]}</span>
            {row.map((value, colIndex) => (
              <div
                key={colIndex}
                className={cn(
                  "w-14 h-10 rounded flex items-center justify-center text-xs font-medium transition-colors",
                  getColor(value),
                  value !== null && "text-foreground",
                )}
              >
                {value !== null ? `${value}%` : "-"}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
