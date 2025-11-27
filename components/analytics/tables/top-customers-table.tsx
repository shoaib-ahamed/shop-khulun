"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface TopCustomersTableProps {
  data?: Array<{ name: string; sales: number }>
}

const tierColors: Record<string, string> = {
  Diamond: "bg-primary/20 text-primary border-primary/30",
  Platinum: "bg-muted text-foreground border-border",
  Gold: "bg-warning/20 text-warning border-warning/30",
  Silver: "bg-muted text-muted-foreground border-border",
}

export function TopCustomersTable({ data }: TopCustomersTableProps) {
  if (!data || data.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        No top customers data available.
      </div>
    )
  }

  // Map API data to table format
  // Note: API currently returns top products, not customers. 
  // We'll adapt it to display "Top Items" or similar if we can't change the API.
  // Assuming the API might be updated to return customers, or we use this for top products for now.
  // Given the component name is TopCustomersTable, let's assume we want to show customers.
  // But the hook returns `top_products`. 
  // Let's adapt to show "Top Performers" (could be products or customers) or just map it.

  const items = data.map((item, index) => ({
    id: index,
    name: item.name,
    email: "N/A", // Placeholder
    orders: 0, // Placeholder
    spent: item.sales,
    tier: item.sales > 10000 ? "Diamond" : item.sales > 5000 ? "Platinum" : "Gold"
  }))

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="border-border hover:bg-transparent">
            <TableHead className="text-muted-foreground">Name</TableHead>
            <TableHead className="text-muted-foreground">Total Sales</TableHead>
            <TableHead className="text-muted-foreground">Tier</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id} className="border-border">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                      {item.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-foreground">{item.name}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-foreground">${item.spent.toLocaleString()}</TableCell>
              <TableCell>
                <Badge variant="outline" className={tierColors[item.tier]}>
                  {item.tier}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
