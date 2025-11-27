"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Search, X, Clock, TrendingUp } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { StoreHeader } from "@/components/storefront/store-header"
import { BottomNav } from "@/components/storefront/bottom-nav"
import { ProductCard } from "@/components/storefront/product-card"
import { products, categories } from "@/lib/store-data"

const recentSearches = ["Headphones", "Running shoes", "T-shirt", "Yoga mat"]
const trendingSearches = ["Smart watch", "Wireless speaker", "Skincare"]

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const router = useRouter()

  const searchResults = useMemo(() => {
    if (query.length < 2) return []
    const searchLower = query.toLowerCase()
    return products.filter(
      (p) => p.name.toLowerCase().includes(searchLower) || p.category.toLowerCase().includes(searchLower),
    )
  }, [query])

  const handleSearch = (searchTerm: string) => {
    if (searchTerm.trim()) {
      router.push(`/products?q=${encodeURIComponent(searchTerm.trim())}`)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(query)
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <StoreHeader />

      <main className="px-4 py-4 md:px-6">
        {/* Search Input */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-12 pl-10 pr-10 text-base"
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </form>

        {/* Search Results or Suggestions */}
        {query.length >= 2 ? (
          <div>
            <h2 className="mb-3 text-sm font-medium text-muted-foreground">
              {searchResults.length} result{searchResults.length !== 1 && "s"}
            </h2>
            {searchResults.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {searchResults.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-muted-foreground">No products found for "{query}"</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Recent Searches */}
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Clock className="h-4 w-4" />
                Recent Searches
              </h2>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <Button key={term} variant="secondary" size="sm" onClick={() => handleSearch(term)}>
                    {term}
                  </Button>
                ))}
              </div>
            </div>

            {/* Trending Searches */}
            <div>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Trending
              </h2>
              <div className="flex flex-wrap gap-2">
                {trendingSearches.map((term) => (
                  <Button key={term} variant="outline" size="sm" onClick={() => handleSearch(term)}>
                    {term}
                  </Button>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div>
              <h2 className="mb-3 text-sm font-medium text-muted-foreground">Browse Categories</h2>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant="outline"
                    className="h-auto justify-start gap-2 py-3 bg-transparent"
                    onClick={() => router.push(`/products?category=${category.id}`)}
                  >
                    <span className="text-lg">{category.icon}</span>
                    <span className="text-sm">{category.name}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
