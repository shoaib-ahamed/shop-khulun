"use client"

import Link from "next/link"
import { ShoppingCart, Search, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/context/cart-context"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export function StoreHeader() {
  const { totalItems } = useCart()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-lg">
      <div className="flex h-14 items-center justify-between px-4 md:h-16 md:px-6">
        {/* Mobile Menu */}
        <Sheet>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon" className="h-10 w-10">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px]">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav className="mt-6 flex flex-col gap-2">
              <Link href="/" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                Home
              </Link>
              <Link href="/products" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                All Products
              </Link>
              <Link
                href="/products?category=electronics"
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                Electronics
              </Link>
              <Link
                href="/products?category=clothing"
                className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted"
              >
                Clothing
              </Link>
              <Link href="/products?category=home" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
                Home & Garden
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-lg font-bold">S</span>
          </div>
          <span className="hidden text-lg font-bold md:inline">ShopKhulen</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            Home
          </Link>
          <Link
            href="/products"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Shop
          </Link>
          <Link
            href="/products?category=electronics"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Electronics
          </Link>
          <Link
            href="/products?category=clothing"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Clothing
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link href="/search">
            <Button variant="ghost" size="icon" className="hidden h-10 w-10 md:flex">
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Button>
          </Link>
          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative h-10 w-10">
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
              <span className="sr-only">Cart</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  )
}
