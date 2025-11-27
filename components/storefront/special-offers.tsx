import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { ProductCard } from "@/components/storefront/product-card"
import { specialOffers } from "@/lib/store-data"

export function SpecialOffers() {
  return (
    <section className="px-4 py-6 md:px-6 md:py-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold md:text-xl">Special Offers</h2>
          <p className="text-sm text-muted-foreground">Limited time deals</p>
        </div>
        <Link
          href="/products?offer=true"
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          See All
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-5">
        {specialOffers.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
