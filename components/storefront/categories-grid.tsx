import Link from "next/link"
import { categories } from "@/lib/store-data"

export function CategoriesGrid() {
  return (
    <section className="px-4 py-6 md:px-6 md:py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold md:text-xl">Categories</h2>
        <Link href="/products" className="text-sm font-medium text-primary hover:underline">
          View All
        </Link>
      </div>
      <div className="grid grid-cols-4 gap-3 md:grid-cols-8 md:gap-4">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/products?category=${category.id}`}
            className="group flex flex-col items-center gap-2 rounded-xl bg-card p-3 text-center shadow-sm transition-all hover:shadow-md active:scale-95"
          >
            <span className="text-2xl md:text-3xl" role="img" aria-label={category.name}>
              {category.icon}
            </span>
            <span className="text-xs font-medium text-foreground group-hover:text-primary md:text-sm">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
