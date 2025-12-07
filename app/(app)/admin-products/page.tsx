"use client"

import * as React from "react"
import { Product } from "@/types/product"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Search, Grid3x3, List, Plus, Edit, Trash2, Download, Upload, ChevronLeft, ChevronRight } from "lucide-react"
import { ProductDetailModal } from "@/components/shared/product-detail-modal"
import { ProductCardSkeleton, TableRowSkeleton } from "@/components/shared/loading-skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { EmptyState } from "@/components/shared/empty-state"
import { Package } from "lucide-react"
import { useTenant } from "@/context/tenant-context"
import { ProductList } from "@/components/products/product-list"
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from "@/hooks/use-products"

export default function ProductsPage() {
  const { tenantId } = useTenant()
  const [viewMode, setViewMode] = React.useState<"grid" | "list">("grid")
  const [selectedProducts, setSelectedProducts] = React.useState<string[]>([])
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null)
  const [page, setPage] = React.useState(1)
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState("all")

  // Use useProducts hook to fetch products
  const { data: productsResponse, isLoading, error } = useProducts(tenantId!)
  const deleteProduct = useDeleteProduct(tenantId!)
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct(tenantId!)

  // Extract products from response
  const allProducts = productsResponse?.products || []

  // console.log('Products data:', { allProducts, isLoading, error })

  // Client-side filtering
  const filteredProducts = allProducts.filter(product => {
    const matchesSearch = !search || product.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = category === "all" || product.category === category
    return matchesSearch && matchesCategory
  })

  const totalProducts = filteredProducts.length
  const products = filteredProducts.slice((page - 1) * 10, page * 10)
  const totalPages = Math.ceil(totalProducts / 10)

  const toggleProductSelection = (id: string) => {
    setSelectedProducts((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  const handleEditProduct = (product: Product) => {
    setSelectedProduct(product)
    setIsModalOpen(true)
  }

  const handleAddProduct = () => {
    setSelectedProduct(null)
    setIsModalOpen(true)
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      await deleteProduct.mutateAsync(id)
    }
  }

  const handleSaveProduct = async (productData: Partial<Product>) => {
    try {

      console.log("from save product", productData)
      if (selectedProduct) {
        await updateProduct.mutateAsync({ id: selectedProduct.id, updates: productData })
      } else {
        await createProduct.mutateAsync({ tenantId: tenantId!, product: productData as any })
      }
      setIsModalOpen(false)
    } catch (error) {
      console.error("Failed to save product:", error)
      // You might want to show a toast error here
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setPage(1) // Reset to first page on search
  }

  const handleCategoryChange = (value: string) => {
    setCategory(value)
    setPage(1) // Reset to first page on filter change
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load products"
        titleBengali="পণ্য লোড করতে ব্যর্থ"
        onRetry={() => window.location.reload()}
      />
    )
  }

  console.log("selected product: ", selectedProduct)

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">পণ্য (Products)</h1>
            <p className="text-muted-foreground">
              আপনার পণ্য তালিকা এবং ইনভেন্টরি পরিচালনা করুন (Manage your product catalog and inventory)
            </p>
          </div>
          <Button onClick={handleAddProduct}>
            <Plus className="mr-2 h-4 w-4" />
            পণ্য যোগ করুন (Add Product)
          </Button>
        </div>

        ÷

        {/* Filters and Actions */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 gap-2">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    className="pl-9"
                    value={search}
                    onChange={handleSearchChange}
                  />
                </div>
                <Select value={category} onValueChange={handleCategoryChange}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Audio">Audio</SelectItem>
                    <SelectItem value="Wearables">Wearables</SelectItem>
                    <SelectItem value="Accessories">Accessories</SelectItem>
                    <SelectItem value="Cables">Cables</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" onClick={() => setViewMode("grid")}>
                  <Grid3x3 className={`h-4 w-4 ${viewMode === "grid" ? "text-primary" : ""}`} />
                </Button>
                <Button variant="outline" size="icon" onClick={() => setViewMode("list")}>
                  <List className={`h-4 w-4 ${viewMode === "list" ? "text-primary" : ""}`} />
                </Button>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedProducts.length > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
                <span className="text-sm font-medium">
                  {selectedProducts.length} product{selectedProducts.length > 1 ? "s" : ""} selected
                </span>
                <div className="ml-auto flex gap-2">
                  <Button size="sm" variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Import
                  </Button>
                  <Button size="sm" variant="destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Products Grid/List */}
        {isLoading ? (
          viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <TableRowSkeleton key={i} columns={7} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        ) : products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            titleBengali="কোনো পণ্য পাওয়া যায়নি"
            description="Get started by adding your first product to the catalog."
            descriptionBengali="ক্যাটালগে আপনার প্রথম পণ্য যোগ করে শুরু করুন।"
            actionLabel="Add Product"
            actionLabelBengali="পণ্য যোগ করুন"
            onAction={handleAddProduct}
          />
        ) : viewMode === "grid" ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => {
              const status = product.quantity === 0 ? "Out of Stock" :
                product.quantity <= (product.low_stock_threshold || 10) ? "Low Stock" : "In Stock"

              return (
                <Card key={product.id} className="group overflow-hidden transition-all hover:shadow-lg">
                  <CardContent className="p-0">
                    <div className="relative aspect-square overflow-hidden bg-muted">
                      <img
                        src="/placeholder.svg"
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform group-hover:scale-110"
                      />
                      <div className="absolute left-2 top-2">
                        <Checkbox
                          checked={selectedProducts.includes(product.id)}
                          onCheckedChange={() => toggleProductSelection(product.id)}
                          className="bg-background"
                        />
                      </div>
                      <div className="absolute right-2 top-2 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-8 w-8"
                          onClick={() => handleEditProduct(product)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="destructive"
                          className="h-8 w-8"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="mb-2 flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold">{product.name}</h3>
                          <p className="text-sm text-muted-foreground">Category: {product.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold">${product.price}</span>
                        <Badge
                          variant={
                            status === "In Stock"
                              ? "default"
                              : status === "Low Stock"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {status}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">Stock: {product.quantity} units</p>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {products.map((product) => {
                  const status = product.quantity === 0 ? "Out of Stock" :
                    product.quantity <= (product.low_stock_threshold || 10) ? "Low Stock" : "In Stock"

                  return (
                    <div key={product.id} className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/50">
                      <Checkbox
                        checked={selectedProducts.includes(product.id)}
                        onCheckedChange={() => toggleProductSelection(product.id)}
                      />
                      <img
                        src="/placeholder.svg"
                        alt={product.name}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="text-sm text-muted-foreground">Category: {product.category}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Price</p>
                        <p className="font-semibold">${product.price}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Stock</p>
                        <p className="font-semibold">{product.quantity}</p>
                      </div>
                      <Badge
                        variant={
                          status === "In Stock"
                            ? "default"
                            : status === "Low Stock"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {status}
                      </Badge>
                      <div className="flex gap-2">
                        <Button size="icon" variant="outline" onClick={() => handleEditProduct(product)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {((page - 1) * 10) + 1}-{Math.min(page * 10, totalProducts)} of {totalProducts} products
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

      <ProductDetailModal
        product={selectedProduct}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSave={handleSaveProduct}
        onDelete={async (id) => {
          await handleDeleteProduct(id)
          setIsModalOpen(false)
        }}
      />
    </>
  )
}
