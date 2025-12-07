"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, X } from "lucide-react"

import { Product } from "@/types/product"

interface ProductDetailModalProps {
  product: Product | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave?: (product: Partial<Product>) => void
  onDelete?: (id: string) => void
}

export function ProductDetailModal({ product, open, onOpenChange, onSave, onDelete }: ProductDetailModalProps) {
  const [images, setImages] = React.useState<string[]>(["/placeholder.svg?height=100&width=100"])
  const [variants, setVariants] = React.useState([
    { size: "Small", color: "Black", sku: "VAR-001", price: 49.99, quantity: 20 },
  ])
  const [activeTab, setActiveTab] = React.useState("basic")



  // Form state
  const [name, setName] = React.useState(product?.name || "")
  const [sku, setSku] = React.useState(product?.sku || "")
  const [category, setCategory] = React.useState(product?.category || "")
  const [price, setPrice] = React.useState(product?.price?.toString() || "")
  const [quantity, setQuantity] = React.useState(product?.quantity?.toString() || "")
  const [description, setDescription] = React.useState(product?.description_en || "")
  const [cost, setCost] = React.useState(product?.cost?.toString() || "")
  const [lowStockThreshold, setLowStockThreshold] = React.useState(product?.low_stock_threshold?.toString() || "")

  const handleSave = () => {
    if (onSave) {
      onSave({
        name,
        sku,
        category,
        price: parseFloat(price) || 0,
        quantity: parseInt(quantity) || 0,
        image: images[0],
        status: "active",
        cost: parseInt(cost) || 0,
        description_en: description,
      })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Product" : "Add New Product"}</DialogTitle>
          <DialogDescription>
            {product ? "Make changes to your product details." : "Add a new product to your catalog."}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic" onClick={() => setActiveTab("basic")}>Basic Info</TabsTrigger>
            <TabsTrigger value="pricing" onClick={() => setActiveTab("pricing")}>Pricing</TabsTrigger>
            <TabsTrigger value="inventory" onClick={() => setActiveTab("inventory")}>Inventory</TabsTrigger>
            <TabsTrigger value="seo" onClick={() => setActiveTab("seo")}>SEO</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            {/* Image Upload */}
            <div className="space-y-2">
              <Label>Product Images</Label>
              <div className="grid grid-cols-5 gap-4">
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <img
                      src={image || "/placeholder.svg"}
                      alt={`Product ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      className="absolute right-1 top-1 rounded-full bg-destructive p-1 opacity-0 transition-opacity group-hover:opacity-100"
                      onClick={() => setImages(images.filter((_, i) => i !== index))}
                    >
                      <X className="h-3 w-3 text-destructive-foreground" />
                    </button>
                  </div>
                ))}
                {images.length < 5 && (
                  <button className="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted transition-colors hover:border-primary">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Upload</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter product name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Enter SKU" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="wearables">Wearables</SelectItem>
                  <SelectItem value="accessories">Accessories</SelectItem>
                  <SelectItem value="cables">Cables</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter product description" rows={5} />
            </div>
          </TabsContent>

          <TabsContent value="pricing" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="price">Price</Label>
                <Input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="compare-price">Compare at Price</Label>
                <Input id="compare-price" type="number" step="0.01" placeholder="0.00" />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cost">Cost per item</Label>
                <Input id="cost" value={cost} onChange={(e) => setCost(e.target.value)} type="number" step="0.01" placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profit">Profit</Label>
                <Input id="profit" type="text" placeholder="--" disabled />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tax">Tax</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select tax rate" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard Rate (10%)</SelectItem>
                  <SelectItem value="reduced">Reduced Rate (5%)</SelectItem>
                  <SelectItem value="zero">Zero Rate (0%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock Quantity</Label>
                <Input id="stock" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="low-stock">Low Stock Threshold</Label>
                <Input id="low-stock" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.target.value)} type="number" placeholder="10" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="barcode">Barcode (ISBN, UPC, GTIN, etc.)</Label>
              <Input id="barcode" placeholder="Enter barcode" />
            </div>

            {/* Variant Management */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Variants</Label>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setVariants([...variants, { size: "", color: "", sku: "", price: 0, quantity: 0 }])}
                >
                  Add Variant
                </Button>
              </div>
              <div className="space-y-2">
                {variants.map((variant, index) => (
                  <div key={index} className="grid grid-cols-6 gap-2 rounded-lg border border-border p-3">
                    <Input placeholder="Size" defaultValue={variant.size} />
                    <Input placeholder="Color" defaultValue={variant.color} />
                    <Input placeholder="SKU" defaultValue={variant.sku} />
                    <Input type="number" placeholder="Price" defaultValue={variant.price} />
                    <Input type="number" placeholder="Stock" defaultValue={variant.quantity} />
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setVariants(variants.filter((_, i) => i !== index))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="seo" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="meta-title">Meta Title</Label>
              <Input id="meta-title" placeholder="Enter meta title" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meta-description">Meta Description</Label>
              <Textarea id="meta-description" placeholder="Enter meta description" rows={3} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="url-handle">URL Handle</Label>
              <Input id="url-handle" placeholder="product-name" />
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="sm:justify-between">
          <div className="flex items-center gap-2">
            {product && onDelete && (
              <Button variant="destructive" onClick={() => onDelete(product.id)}>
                Delete Product
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>{product ? "Save Changes" : "Add Product"}</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
