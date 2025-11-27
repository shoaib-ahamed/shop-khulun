import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="aspect-square animate-pulse bg-muted" />
        <div className="space-y-3 p-4">
          <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          <div className="flex items-center justify-between">
            <div className="h-5 w-16 animate-pulse rounded bg-muted" />
            <div className="h-5 w-20 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function TableRowSkeleton({ columns = 6 }: { columns?: number }) {
  return (
    <div className="flex items-center gap-4 p-4">
      {Array.from({ length: columns }).map((_, i) => (
        <div
          key={i}
          className={cn("h-4 animate-pulse rounded bg-muted", i === 0 ? "w-48" : i === columns - 1 ? "w-24" : "flex-1")}
        />
      ))}
    </div>
  )
}

export function CustomerCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-20 w-20 animate-pulse rounded-full bg-muted" />
          <div className="w-full space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted mx-auto" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-muted mx-auto" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted mx-auto" />
          </div>
          <div className="grid w-full grid-cols-2 gap-4 border-t border-border pt-4">
            <div className="space-y-2">
              <div className="h-3 w-12 animate-pulse rounded bg-muted mx-auto" />
              <div className="h-5 w-8 animate-pulse rounded bg-muted mx-auto" />
            </div>
            <div className="space-y-2">
              <div className="h-3 w-16 animate-pulse rounded bg-muted mx-auto" />
              <div className="h-5 w-12 animate-pulse rounded bg-muted mx-auto" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded bg-muted" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="space-y-2">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-8 w-32 animate-pulse rounded bg-muted" />
              <div className="h-3 w-40 animate-pulse rounded bg-muted" />
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}
