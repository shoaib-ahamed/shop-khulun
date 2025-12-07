"use client"
import React from "react"
import { useCustomers } from "@/hooks/use-customers"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Search, Mail, MessageSquare, Download, Plus, Phone, ChevronLeft, ChevronRight } from "lucide-react"
import { CustomerCardSkeleton } from "@/components/shared/loading-skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { EmptyState } from "@/components/shared/empty-state"
import { Users } from "lucide-react"
import { useTenant } from "@/context/tenant-context"

export default function CustomersPage() {
  const { tenantId } = useTenant()
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")

  // React Query hooks
  const { data: customersResponse, isLoading, error } = useCustomers(tenantId!)

  console.log({customersResponse})

  // Extract customers from response
  const allCustomers = customersResponse?.customers || []

  // Client-side filtering
  const filteredCustomers = allCustomers.filter(customer =>
    !search ||
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    (customer.email?.toLowerCase().includes(search.toLowerCase()) || false)
  )

  console.log({filteredCustomers})

  const totalCustomers = filteredCustomers.length
  const customers = filteredCustomers.slice((page - 1) * 10, page * 10)
  const totalPages = Math.ceil(totalCustomers / 10)

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1) // Reset to first page on search
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load customers"
        titleBengali="গ্রাহক লোড করতে ব্যর্থ"
        onRetry={() => window.location.reload()}
      />
    )
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">গ্রাহক (Customers)</h1>
            <p className="text-muted-foreground">
              আপনার গ্রাহক সম্পর্ক এবং যোগাযোগ পরিচালনা করুন (Manage your customer relationships and communications)
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              CSV রপ্তানি (Export CSV)
            </Button>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              গ্রাহক যোগ করুন (Add Customer)
            </Button>
          </div>
        </div>

        {/* Search and Stats */}
        <div className="grid gap-4 lg:grid-cols-4">
          <Card className="lg:col-span-3">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or phone..."
                  className="pl-9"
                  value={search}
                  onChange={handleSearchChange}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCustomers}</div>
              <p className="text-xs text-muted-foreground">Active accounts</p>
            </CardContent>
          </Card>
        </div>

        {/* Customer Cards */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <CustomerCardSkeleton key={i} />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers found"
            titleBengali="কোনো গ্রাহক পাওয়া যায়নি"
            description="Start building your customer base by adding your first customer."
            descriptionBengali="আপনার প্রথম গ্রাহক যোগ করে আপনার গ্রাহক ভিত্তি তৈরি শুরু করুন।"
            actionLabel="Add Customer"
            actionLabelBengali="গ্রাহক যোগ করুন"
            onAction={() => { }}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {customers.map((customer: any) => (
              <Card key={customer.id} className="group overflow-hidden transition-all hover:shadow-lg">
                <CardContent className="p-6">
                  <div className="flex flex-col items-center space-y-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src="/placeholder.svg" />
                      <AvatarFallback>
                        {customer.name
                          .split(" ")
                          .map((n: string) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="space-y-1 text-center">
                      <h3 className="font-semibold">{customer.name}</h3>
                      <p className="text-sm text-muted-foreground">{customer.email || 'No email'}</p>
                      <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        <span>{customer.phone}</span>
                      </div>
                    </div>

                    <div className="grid w-full grid-cols-2 gap-4 border-t border-border pt-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Orders</p>
                        <p className="text-lg font-semibold">{customer.total_orders || 0}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Total Spent</p>
                        <p className="text-lg font-semibold">${(customer.total_spent || 0).toFixed(0)}</p>
                      </div>
                    </div>

                    <div className="w-full space-y-2">
                      <div className="text-center text-xs text-muted-foreground">
                        Joined: {new Date(customer.created_at).toLocaleDateString()}
                      </div>
                      <div className="flex flex-wrap justify-center gap-1">
                        {/* Tags placeholder - could be added to DB schema later */}
                        <Badge variant="secondary" className="text-xs">
                          Customer
                        </Badge>
                      </div>
                    </div>

                    <div className="grid w-full grid-cols-2 gap-2">
                      <Button variant="outline" size="sm">
                        <MessageSquare className="mr-2 h-3 w-3" />
                        SMS
                      </Button>
                      <Button variant="outline" size="sm">
                        <Mail className="mr-2 h-3 w-3" />
                        Email
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {((page - 1) * 10) + 1}-{Math.min(page * 10, totalCustomers)} of {totalCustomers} customers
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={page >= totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
