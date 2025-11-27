"use client"

const regions = [
  { name: "North America", percentage: 42, revenue: "$125,400" },
  { name: "Europe", percentage: 28, revenue: "$83,600" },
  { name: "Asia Pacific", percentage: 18, revenue: "$53,800" },
  { name: "Latin America", percentage: 8, revenue: "$23,900" },
  { name: "Other", percentage: 4, revenue: "$11,950" },
]

export function GeographicDistribution() {
  return (
    <div className="space-y-4">
      {regions.map((region) => (
        <div key={region.name} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-foreground">{region.name}</span>
            <span className="text-muted-foreground">{region.revenue}</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${region.percentage}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">{region.percentage}% of total</p>
        </div>
      ))}
    </div>
  )
}
