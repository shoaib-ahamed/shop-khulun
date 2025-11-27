"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle } from "lucide-react"

const deadStock = [
  { id: 1, sku: "PRD-001", name: "Winter Jacket XL", stock: 45, daysSinceLastSale: 120, value: 2250 },
  { id: 2, sku: "PRD-042", name: "Vintage Lamp", stock: 28, daysSinceLastSale: 95, value: 1400 },
  { id: 3, sku: "PRD-089", name: "Leather Wallet", stock: 62, daysSinceLastSale: 88, value: 1860 },
  { id: 4, sku: "PRD-156", name: "Garden Tool Set", stock: 35, daysSinceLastSale: 75, value: 1050 },
]

export function DeadStockTable() {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-muted-foreground">Product</TableHead>
            <TableHead className="text-muted-foreground">Stock</TableHead>
            <TableHead className="text-muted-foreground">Days Stale</TableHead>
            <TableHead className="text-muted-foreground">Value at Risk</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {deadStock.map((item) => (
            <TableRow key={item.id} className="border-border">
              <TableCell>
                <div>
                  <p className="font-medium text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.sku}</p>
                </div>
              </TableCell>
              <TableCell className="text-foreground">{item.stock} units</TableCell>
              <TableCell>
                <Badge variant="outline" className="bg-destructive/20 text-destructive border-destructive/30">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {item.daysSinceLastSale} days
                </Badge>
              </TableCell>
              <TableCell className="text-foreground">${item.value.toLocaleString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
