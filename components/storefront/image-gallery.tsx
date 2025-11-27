"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface ImageGalleryProps {
  images: string[]
  productName: string
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Create multiple images for demo (normally would come from product data)
  const allImages = images.length > 1 ? images : [images[0], images[0], images[0]]

  const goTo = (index: number) => {
    setCurrentIndex(index)
    scrollRef.current?.scrollTo({
      left: index * scrollRef.current.clientWidth,
      behavior: "smooth",
    })
  }

  const goNext = () => {
    const next = (currentIndex + 1) % allImages.length
    goTo(next)
  }

  const goPrev = () => {
    const prev = (currentIndex - 1 + allImages.length) % allImages.length
    goTo(prev)
  }

  const handleScroll = () => {
    if (!scrollRef.current) return
    const index = Math.round(scrollRef.current.scrollLeft / scrollRef.current.clientWidth)
    setCurrentIndex(index)
  }

  return (
    <div className="relative">
      {/* Main Image Carousel */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto"
      >
        {allImages.map((image, index) => (
          <Dialog key={index}>
            <DialogTrigger asChild>
              <div className="relative aspect-square w-full shrink-0 cursor-zoom-in snap-center">
                <Image
                  src={image || "/placeholder.svg"}
                  alt={`${productName} - Image ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority={index === 0}
                />
                <button className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/80 backdrop-blur-sm">
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </DialogTrigger>
            <DialogContent className="max-w-4xl border-0 bg-transparent p-0">
              <DialogTitle className="sr-only">{productName} - Full Image</DialogTitle>
              <div className="relative aspect-square w-full">
                <Image
                  src={image || "/placeholder.svg"}
                  alt={`${productName} - Image ${index + 1}`}
                  fill
                  className="object-contain"
                  sizes="100vw"
                />
              </div>
            </DialogContent>
          </Dialog>
        ))}
      </div>

      {/* Navigation Arrows (desktop) */}
      <Button
        variant="outline"
        size="icon"
        className="absolute left-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm md:flex"
        onClick={goPrev}
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="absolute right-2 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm md:flex"
        onClick={goNext}
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Dots Indicator */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
        {allImages.map((_, index) => (
          <button
            key={index}
            onClick={() => goTo(index)}
            className={cn(
              "h-2 rounded-full transition-all",
              currentIndex === index ? "w-6 bg-primary" : "w-2 bg-foreground/30",
            )}
            aria-label={`Go to image ${index + 1}`}
          />
        ))}
      </div>

      {/* Thumbnails (desktop) */}
      <div className="mt-3 hidden gap-2 md:flex">
        {allImages.map((image, index) => (
          <button
            key={index}
            onClick={() => goTo(index)}
            className={cn(
              "relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
              currentIndex === index ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
            )}
          >
            <Image
              src={image || "/placeholder.svg"}
              alt={`${productName} thumbnail ${index + 1}`}
              fill
              className="object-cover"
              sizes="64px"
            />
          </button>
        ))}
      </div>
    </div>
  )
}
