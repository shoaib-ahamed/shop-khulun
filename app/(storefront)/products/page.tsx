"use client"

import { useState, useMemo, useCallback, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { StoreHeader } from "@/components/storefront/store-header"
import { BottomNav } from "@/components/storefront/bottom-nav"
import { WhatsAppButton } from "@/components/storefront/whatsapp-button"
import { ProductCard } from "@/components/storefront/product-card"
import { FilterSheet } from "@/components/storefront/filter-sheet"
import { SortDropdown, type SortOption } from "@/components/storefront/sort-dropdown"
import { BackToTop } from "@/components/storefront/back-to-top"
import { products } from "@/lib/store-data"
import { Loader2 } from "lucide-react"

const ITEMS_PER_PAGE = 8

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category")
  const query = searchParams.get("q")

  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategory ? [initialCategory] : [])
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500])
  const [inStockOnly, setInStockOnly] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>("featured")
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE)
  const [isLoading, setIsLoading] = useState(false)
  const loaderRef = useRef<HTMLDivElement>(null)

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...products]

    // Search query filter
    if (query) {
      const searchLower = query.toLowerCase()
      result = result.filter(
        (p) => p.name.toLowerCase().includes(searchLower) || p.category.toLowerCase().includes(searchLower),
      )
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category))
    }

    // Price filter
    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

    // Stock filter
    if (inStockOnly) {
      result = result.filter((p) => p.inStock)
    }

    // Sort
    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        result.sort((a, b) => b.price - a.price)
        break
      case "rating":
        result.sort((a, b) => b.rating - a.rating)
        break
      case "newest":
        result.sort((a, b) => Number.parseInt(b.id) - Number.parseInt(a.id))
        break
      default:
        // Featured - keep original order
        break
    }

    return result
  }, [query, selectedCategories, priceRange, inStockOnly, sortBy])

  const displayedProducts = filteredProducts.slice(0, displayCount)
  const hasMore = displayCount < filteredProducts.length

  // Infinite scroll
  const loadMore = useCallback(() => {
    if (isLoading || !hasMore) return
    setIsLoading(true)
    setTimeout(() => {
      setDisplayCount((prev) => prev + ITEMS_PER_PAGE)
      setIsLoading(false)
    }, 500)
  }, [isLoading, hasMore])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore()
        }
      },
      { threshold: 0.1 },
    )

    if (loaderRef.current) {
      observer.observe(loaderRef.current)
    }

    return () => observer.disconnect()
  }, [loadMore])

  // Reset display count when filters change
  useEffect(() => {
    setDisplayCount(ITEMS_PER_PAGE)
  }, [selectedCategories, priceRange, inStockOnly, sortBy, query])

  const clearFilters = () => {
    setSelectedCategories([])
    setPriceRange([0, 500])
    setInStockOnly(false)
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <StoreHeader />

      <main className="px-4 py-4 md:px-6">
        {/* Page Header */}
        <div className="mb-4">
          <h1 className="text-xl font-bold md:text-2xl">{query ? `Results for "${query}"` : "All Products"}</h1>
          <p className="text-sm text-muted-foreground">
            {filteredProducts.length} product{filteredProducts.length !== 1 && "s"} found
          </p>
        </div>

        {/* Filters & Sort Bar */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <FilterSheet
            selectedCategories={selectedCategories}
            onCategoriesChange={setSelectedCategories}
            priceRange={priceRange}
            onPriceRangeChange={setPriceRange}
            inStockOnly={inStockOnly}
            onInStockOnlyChange={setInStockOnly}
            onClearFilters={clearFilters}
          />
          <SortDropdown value={sortBy} onChange={setSortBy} />
        </div>

        {/* Products Grid */}
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="mb-2 text-lg font-medium">No products found</p>
            <p className="text-sm text-muted-foreground">Try adjusting your filters or search query</p>
          </div>
        )}

        {/* Infinite Scroll Loader */}
        {hasMore && (
          <div ref={loaderRef} className="flex items-center justify-center py-8">
            {isLoading && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
          </div>
        )}
      </main>

      <BackToTop />
      <WhatsAppButton />
      <BottomNav />
    </div>
  )
}
