"use client"

import { useState } from "react"
import { usePOSStore, type Product } from "@/lib/pos-store"
import { useProducts } from "@/hooks/use-products"
import { useTenant } from "@/context/tenant-context"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, ScanBarcode, Star, Package, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

const categories = [
  { id: "all", label: "All", labelBn: "সব" },
  { id: "food", label: "Food", labelBn: "খাবার" },
  { id: "beverages", label: "Beverages", labelBn: "পানীয়" },
  { id: "grocery", label: "Grocery", labelBn: "মুদি" },
]

export function ProductGrid() {
  const { tenantId } = useTenant()
  const { language, addToCart } = usePOSStore()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")
  const [showInStockOnly, setShowInStockOnly] = useState(false)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [tappedId, setTappedId] = useState<string | null>(null)

  // Fetch products using React Query
  const { data: productsResponse, isLoading } = useProducts(tenantId!)
  const allProducts = productsResponse?.products || []
  const products = (allProducts as any[]) || []

  // Map API products to POS products (adapting types)
  const posProducts: Product[] = products.map(p => ({
    id: p.id,
    name: p.name,
    nameBn: p.name, // Fallback as API doesn't have nameBn yet
    price: p.price,
    stock: p.quantity,
    category: p.category as any,
    image: "/placeholder.svg", // Placeholder
    isFavorite: false, // Placeholder
  }))

  const filteredProducts = posProducts.filter((product) => {
    // Search is handled by API, but we can double check locally for immediate feedback if needed
    // const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase())
    const matchesStock = !showInStockOnly || product.stock > 0
    const matchesFavorites = !showFavoritesOnly || product.isFavorite

    return matchesStock && matchesFavorites
  })

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return

    setTappedId(product.id)
    addToCart(product)

    setTimeout(() => setTappedId(null), 200)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={language === "bn" ? "পণ্য খুঁজুন..." : "Search products..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-10"
          />
          <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
            <ScanBarcode className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 p-2 border-b border-border overflow-x-auto">
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={category === cat.id ? "default" : "ghost"}
            size="sm"
            onClick={() => setCategory(cat.id)}
            className="shrink-0"
          >
            {language === "bn" ? cat.labelBn : cat.label}
          </Button>
        ))}
      </div>

      {/* Quick filters */}
      <div className="flex gap-2 p-2 border-b border-border">
        <Button
          variant={showInStockOnly ? "secondary" : "outline"}
          size="sm"
          onClick={() => setShowInStockOnly(!showInStockOnly)}
          className="text-xs"
        >
          <Package className="w-3 h-3 mr-1" />
          {language === "bn" ? "স্টকে আছে" : "In Stock"}
        </Button>
        <Button
          variant={showFavoritesOnly ? "secondary" : "outline"}
          size="sm"
          onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          className="text-xs"
        >
          <Star className="w-3 h-3 mr-1" />
          {language === "bn" ? "প্রিয়" : "Favorites"}
        </Button>
      </div>

      {/* Product grid */}
      <div className="flex-1 overflow-y-auto p-2">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => handleAddToCart(product)}
                disabled={product.stock <= 0}
                className={cn(
                  "relative bg-card border border-border rounded-lg p-2 text-left transition-all touch-target",
                  "hover:border-primary hover:shadow-sm active:scale-95",
                  tappedId === product.id && "scale-95 border-primary bg-primary/5",
                  product.stock <= 0 && "opacity-50 cursor-not-allowed",
                )}
              >
                {/* Stock badge */}
                <Badge
                  variant={product.stock > 5 ? "secondary" : product.stock > 0 ? "outline" : "destructive"}
                  className="absolute top-1 right-1 text-[10px] px-1.5 py-0"
                >
                  {product.stock}
                </Badge>

                {/* Favorite indicator */}
                {product.isFavorite && <Star className="absolute top-1 left-1 w-3 h-3 fill-warning text-warning" />}

                {/* Product image */}
                <div className="aspect-square rounded-md bg-muted mb-2 overflow-hidden">
                  <img
                    src={product.image || "/placeholder.svg"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Product info */}
                <p className="text-xs font-medium truncate">{language === "bn" ? product.nameBn : product.name}</p>
                <p className="text-sm font-bold text-primary">৳{product.price}</p>
              </button>
            ))}
          </div>
        )}

        {!isLoading && filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <Package className="w-10 h-10 mb-2" />
            <p>{language === "bn" ? "কোনো পণ্য পাওয়া যায়নি" : "No products found"}</p>
          </div>
        )}
      </div>
    </div>
  )
}
