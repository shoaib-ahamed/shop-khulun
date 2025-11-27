"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import type { Product } from "@/lib/store-data"

interface ProductTabsProps {
  product: Product
}

const tabs = ["Description", "Details", "Reviews"]

export function ProductTabs({ product }: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState("Description")

  return (
    <div>
      {/* Tab Headers */}
      <div className="flex border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "relative px-4 py-3 text-sm font-medium transition-colors",
              activeTab === tab ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab}
            {activeTab === tab && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="py-4">
        {activeTab === "Description" && (
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Experience premium quality with our carefully curated selection. Each product is designed with attention
              to detail and built to last.
            </p>
          </div>
        )}

        {activeTab === "Details" && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Category</span>
              <span className="font-medium capitalize">{product.category}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Rating</span>
              <span className="font-medium">{product.rating} / 5</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Reviews</span>
              <p className="text-sm">Based on {product.reviews} reviews</p>
            </div>
            <div className="flex justify-between py-2 border-b border-border">
              <span className="text-muted-foreground">Availability</span>
              <span className={cn("font-medium", product.inStock ? "text-success" : "text-destructive")}>
                {product.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>
          </div>
        )}

        {activeTab === "Reviews" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl font-bold">{product.rating}</div>
              <div>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={cn("text-lg", star <= Math.round(product.rating) ? "text-yellow-500" : "text-muted")}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{product.reviews} reviews</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Customer reviews will be displayed here.</p>
          </div>
        )}
      </div>
    </div>
  )
}
