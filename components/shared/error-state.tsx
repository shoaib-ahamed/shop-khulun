"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface ErrorStateProps {
  title?: string
  titleBengali?: string
  description?: string
  descriptionBengali?: string
  onRetry?: () => void
}

export function ErrorState({
  title = "Something went wrong",
  titleBengali = "কিছু ভুল হয়েছে",
  description = "We couldn't load this content. Please try again.",
  descriptionBengali = "আমরা এই বিষয়বস্তু লোড করতে পারিনি। অনুগ্রহ করে আবার চেষ্টা করুন।",
  onRetry,
}: ErrorStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-12">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
          <AlertCircle className="h-8 w-8 text-red-500" />
        </div>
        <h3 className="mt-4 text-lg font-semibold">
          {titleBengali} / {title}
        </h3>
        <p className="mt-2 text-center text-sm text-muted-foreground max-w-md">
          {descriptionBengali}
          <br />
          {description}
        </p>
        {onRetry && (
          <Button onClick={onRetry} className="mt-6">
            <RefreshCw className="mr-2 h-4 w-4" />
            আবার চেষ্টা করুন (Try Again)
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
