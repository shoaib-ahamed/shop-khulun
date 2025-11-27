"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ShoppingCart } from "lucide-react"

interface ReorderAlertsTableProps {
  data: Array<{
    id: string
    name: string
    quantity: number
    low_stock_threshold: number
  }>
}

const urgencyStyles: Record<string, string> = {
  critical: "bg-destructive/20 text-destructive border-destructive/30",
  high: "bg-warning/20 text-warning border-warning/30",
  medium: "bg-primary/20 text-primary border-primary/30",
  low: "bg-muted text-muted-foreground border-border",
}

export function ReorderAlertsTable({ data }: ReorderAlertsTableProps) {
  if (!data || data.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No reorder alerts at this time.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-muted-foreground">Product</TableHead>
            <TableHead className="text-muted-foreground">Current / Reorder</TableHead>
            <TableHead className="text-muted-foreground">Urgency</TableHead>
            <TableHead className="text-muted-foreground">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item) => {
            const urgency = item.quantity === 0 ? "critical" :
              item.quantity <= (item.low_stock_threshold / 2) ? "high" : "medium"
            const suggestedOrder = (item.low_stock_threshold * 3) - item.quantity

            return (
              <TableRow key={item.id} className="border-border">
                <TableCell>
                  <div>
                    <p className="font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">ID: {item.id.slice(0, 8)}</p>
                  </div>
                </TableCell>
                <TableCell className="text-foreground">
                  <span className={item.quantity < item.low_stock_threshold ? "text-destructive" : ""}>{item.quantity}</span>
                  <span className="text-muted-foreground"> / {item.low_stock_threshold}</span>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={urgencyStyles[urgency]}>
                    {urgency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" className="h-8 gap-1 border-border bg-transparent">
                    <ShoppingCart className="h-3 w-3" />
                    Order {suggestedOrder > 0 ? suggestedOrder : 10}
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
