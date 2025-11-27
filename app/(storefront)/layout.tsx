import type React from "react"
import type { Metadata } from "next"
import { CartProvider } from "@/context/cart-context"

export const metadata: Metadata = {
  title: "ShopKhulen - Quality Products, Great Prices",
  description:
    "Discover quality products with fast delivery and easy returns. Shop electronics, clothing, home goods, and more.",
}

export default function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <CartProvider>{children}</CartProvider>
  )
}
