"use client"

import { useState, use } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Share2, Heart, Check, ShoppingCart, Truck, RotateCcw, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BottomNav } from "@/components/storefront/bottom-nav"
import { WhatsAppButton } from "@/components/storefront/whatsapp-button"
import { ImageGallery } from "@/components/storefront/image-gallery"
import { QuantitySelector } from "@/components/storefront/quantity-selector"
import { ProductTabs } from "@/components/storefront/product-tabs"
import { RelatedProducts } from "@/components/storefront/related-products"
import { useCart } from "@/context/cart-context"
import { products } from "@/lib/store-data"
import { cn } from "@/lib/utils"

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { addToCart, isInCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)

  const product = products.find((p) => p.id === id)

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <p className="text-lg font-medium">Product not found</p>
        <Button onClick={() => router.push("/products")}>Back to Products</Button>
      </div>
    )
  }

  const inCart = isInCart(product.id)
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const handleAddToCart = () => {
    addToCart(product, quantity)
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name}`,
          url: window.location.href,
        })
      } catch {
        // User cancelled or share failed
      }
    }
  }

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur-lg">
        <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
          <span className="sr-only">Go back</span>
        </Button>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => setIsWishlisted(!isWishlisted)}>
            <Heart className={cn("h-5 w-5", isWishlisted && "fill-destructive text-destructive")} />
            <span className="sr-only">Add to wishlist</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10" onClick={handleShare}>
            <Share2 className="h-5 w-5" />
            <span className="sr-only">Share</span>
          </Button>
        </div>
      </header>

      <main>
        {/* Image Gallery */}
        <ImageGallery images={[product.image]} productName={product.name} />

        {/* Product Info */}
        <div className="px-4 py-4 md:px-6">
          {/* Badges */}
          <div className="mb-2 flex flex-wrap gap-2">
            {discount && <Badge variant="destructive">-{discount}% OFF</Badge>}
            {product.inStock ? (
              <Badge variant="secondary" className="bg-success/10 text-success">
                In Stock
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                Out of Stock
              </Badge>
            )}
          </div>

          {/* Name */}
          <h1 className="mb-2 text-xl font-bold md:text-2xl">{product.name}</h1>

          {/* Rating */}
          <div className="mb-4 flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={cn("text-sm", star <= Math.round(product.rating) ? "text-yellow-500" : "text-muted")}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating} ({product.reviews} reviews)
            </span>
          </div>

          {/* Price */}
          <div className="mb-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold md:text-3xl">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-lg text-muted-foreground line-through">${product.originalPrice.toFixed(2)}</span>
            )}
          </div>

          {/* Quantity Selector (desktop) */}
          <div className="mb-6 hidden md:block">
            <label className="mb-2 block text-sm font-medium">Quantity</label>
            <div className="flex items-center gap-4">
              <QuantitySelector value={quantity} onChange={setQuantity} max={99} />
              {product.inStock && <span className="text-sm text-muted-foreground">In Stock</span>}
            </div>
          </div>

          {/* Add to Cart Button (desktop) */}
          <div className="mb-6 hidden gap-3 md:flex">
            <Button size="lg" className="flex-1 gap-2" disabled={!product.inStock || inCart} onClick={handleAddToCart}>
              {inCart ? (
                <>
                  <Check className="h-5 w-5" />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5" />
                  Add to Cart
                </>
              )}
            </Button>
            {inCart && (
              <Button variant="outline" size="lg" asChild>
                <Link href="/cart">View Cart</Link>
              </Button>
            )}
          </div>

          {/* Features */}
          <div className="mb-6 grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-1 rounded-lg bg-muted/50 p-3 text-center">
              <Truck className="h-5 w-5 text-muted-foreground" />
              <span className="text-xs font-medium">Free Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-lg bg-muted/50 p-3 text-center">
              <RotateCcw className="h-5 w-5 text-muted-foreground" />
              <span className="text-xs font-medium">Easy Returns</span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-lg bg-muted/50 p-3 text-center">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <span className="text-xs font-medium">Warranty</span>
            </div>
          </div>

          {/* Tabs */}
          <ProductTabs product={product} />

          {/* Related Products */}
          <RelatedProducts currentProduct={product} />
        </div>
      </main>

      {/* Sticky Add to Cart (mobile) */}
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-border bg-card p-4 md:hidden">
        <div className="mb-3 flex items-center justify-between">
          <QuantitySelector value={quantity} onChange={setQuantity} max={99} />
          <span className="text-lg font-bold">${(product.price * quantity).toFixed(2)}</span>
        </div>
        <Button size="lg" className="w-full gap-2" disabled={!product.inStock || inCart} onClick={handleAddToCart}>
          {inCart ? (
            <>
              <Check className="h-5 w-5" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-5 w-5" />
              Add to Cart
            </>
          )}
        </Button>
      </div>

      <WhatsAppButton className="bottom-36 md:bottom-6" />
      <BottomNav />
    </div>
  )
}
