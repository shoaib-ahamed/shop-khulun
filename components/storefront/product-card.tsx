"use client"

import Link from "next/link"
import Image from "next/image"
import { Plus, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/context/cart-context"
import type { Product } from "@/lib/store-data"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart, isInCart } = useCart()
  const inCart = isInCart(product.id)
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-all hover:shadow-md",
        className,
      )}
    >
      {/* Image */}
      <Link href={`/product/${product.id}`} className="relative aspect-square overflow-hidden">
        <Image
          src={product.image || "/placeholder.svg"}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {discount && <Badge className="bg-destructive text-destructive-foreground">-{discount}%</Badge>}
        </div>
        {/* Out of stock overlay */}
        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <span className="rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3">
        <Link href={`/product/${product.id}`} className="flex-1">
          <h3 className="mb-1 line-clamp-2 text-sm font-medium leading-tight text-foreground group-hover:text-primary md:text-base">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-bold text-foreground md:text-lg">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>
          <Button
            size="icon"
            variant={inCart ? "default" : "outline"}
            className="h-9 w-9 shrink-0"
            disabled={!product.inStock}
            onClick={(e) => {
              e.preventDefault()
              if (!inCart) addToCart(product)
            }}
          >
            {inCart ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span className="sr-only">{inCart ? "In cart" : "Add to cart"}</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
