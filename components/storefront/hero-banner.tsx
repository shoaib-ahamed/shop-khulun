import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <div className="px-4 py-8 md:px-6 md:py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="mb-3 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary md:text-sm">
            New Season Collection
          </span>
          <h1 className="mb-4 text-balance text-3xl font-bold tracking-tight md:text-5xl lg:text-6xl">
            Discover Quality Products
          </h1>
          <p className="mb-6 text-pretty text-muted-foreground md:text-lg">
            Shop the latest trends with fast delivery and easy returns. Quality you can trust, prices you&apos;ll love.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href="/products">
                Shop Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-12 px-6 text-base bg-transparent">
              <Link href="/products?offer=true">View Offers</Link>
            </Button>
          </div>
        </div>
      </div>
      {/* Decorative elements */}
      <div className="absolute -left-20 -top-20 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-accent/5 blur-3xl" />
    </section>
  )
}
