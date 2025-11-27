import { StoreHeader } from "@/components/storefront/store-header"
import { HeroBanner } from "@/components/storefront/hero-banner"
import { SearchBar } from "@/components/storefront/search-bar"
import { CategoriesGrid } from "@/components/storefront/categories-grid"
import { FeaturedCarousel } from "@/components/storefront/featured-carousel"
import { SpecialOffers } from "@/components/storefront/special-offers"
import { BottomNav } from "@/components/storefront/bottom-nav"
import { WhatsAppButton } from "@/components/storefront/whatsapp-button"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <StoreHeader />
      <main>
        <HeroBanner />
        <SearchBar />
        <CategoriesGrid />
        <FeaturedCarousel />
        <SpecialOffers />
      </main>
      <WhatsAppButton />
      <BottomNav />
    </div>
  )
}
