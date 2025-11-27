"use client"

import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet"
import { categories } from "@/lib/store-data"

interface FilterSheetProps {
  selectedCategories: string[]
  onCategoriesChange: (categories: string[]) => void
  priceRange: [number, number]
  onPriceRangeChange: (range: [number, number]) => void
  inStockOnly: boolean
  onInStockOnlyChange: (value: boolean) => void
  onClearFilters: () => void
}

export function FilterSheet({
  selectedCategories,
  onCategoriesChange,
  priceRange,
  onPriceRangeChange,
  inStockOnly,
  onInStockOnlyChange,
  onClearFilters,
}: FilterSheetProps) {
  const [open, setOpen] = useState(false)
  const hasFilters = selectedCategories.length > 0 || priceRange[0] > 0 || priceRange[1] < 500 || inStockOnly

  const toggleCategory = (categoryId: string) => {
    if (selectedCategories.includes(categoryId)) {
      onCategoriesChange(selectedCategories.filter((c) => c !== categoryId))
    } else {
      onCategoriesChange([...selectedCategories, categoryId])
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2 bg-transparent">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {hasFilters && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
              {selectedCategories.length + (inStockOnly ? 1 : 0) + (priceRange[0] > 0 || priceRange[1] < 500 ? 1 : 0)}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl md:h-auto md:max-h-[600px]">
        <SheetHeader className="pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle>Filters</SheetTitle>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={onClearFilters}>
                Clear all
              </Button>
            )}
          </div>
        </SheetHeader>

        <div className="space-y-6 overflow-y-auto pb-20 md:pb-0">
          {/* Categories */}
          <div>
            <h3 className="mb-3 font-medium">Categories</h3>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-border p-3 transition-colors hover:bg-muted has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                >
                  <Checkbox
                    checked={selectedCategories.includes(category.id)}
                    onCheckedChange={() => toggleCategory(category.id)}
                  />
                  <span className="text-sm">{category.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="mb-3 font-medium">Price Range</h3>
            <div className="space-y-4">
              <Slider
                value={priceRange}
                onValueChange={(value) => onPriceRangeChange(value as [number, number])}
                min={0}
                max={500}
                step={10}
                className="py-4"
              />
              <div className="flex items-center justify-between text-sm">
                <span className="rounded bg-muted px-2 py-1">${priceRange[0]}</span>
                <span className="text-muted-foreground">to</span>
                <span className="rounded bg-muted px-2 py-1">${priceRange[1]}</span>
              </div>
            </div>
          </div>

          {/* Stock */}
          <div>
            <label className="flex cursor-pointer items-center gap-3">
              <Checkbox checked={inStockOnly} onCheckedChange={(checked) => onInStockOnlyChange(checked as boolean)} />
              <Label className="cursor-pointer">In stock only</Label>
            </label>
          </div>
        </div>

        <SheetFooter className="absolute bottom-0 left-0 right-0 border-t border-border bg-background p-4 md:relative md:mt-6 md:border-0 md:p-0">
          <Button className="w-full" size="lg" onClick={() => setOpen(false)}>
            Show Results
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
