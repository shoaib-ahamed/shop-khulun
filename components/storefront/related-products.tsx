"use client"

import { useRef } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/storefront/product-card"
import { products, type Product } from "@/lib/store-data"

interface RelatedProductsProps {
  currentProduct: Product
}

export function RelatedProducts({ currentProduct }: RelatedProductsProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const relatedProducts = products.filter((p) => p.category === currentProduct.category && p.id !== currentProduct.id)

  if (relatedProducts.length === 0) return null

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return
    const scrollAmount = scrollRef.current.clientWidth * 0.8
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    })
  }

  return (
    <section className="py-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Related Products</h2>
        <div className="hidden gap-2 md:flex">
          <Button variant="outline" size="icon" className="h-8 w-8 bg-transparent" onClick={() => scroll("left")}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8 bg-transparent" onClick={() => scroll("right")}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div
        ref={scrollRef}
        className="scrollbar-hide -mx-4 flex gap-3 overflow-x-auto px-4 touch-pan-x md:-mx-0 md:px-0"
      >
        {relatedProducts.map((product) => (
          <ProductCard key={product.id} product={product} className="w-[160px] shrink-0 md:w-[200px]" />
        ))}
      </div>
    </section>
  )
}
