"use client"

import type { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  titleBengali: string
  description: string
  descriptionBengali: string
  actionLabel?: string
  actionLabelBengali?: string
  onAction?: () => void
}

export function EmptyState({
  icon: Icon,
  title,
  titleBengali,
  description,
  descriptionBengali,
  actionLabel,
  actionLabelBengali,
  onAction,
}: EmptyStateProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center py-16">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
          <Icon className="h-10 w-10 text-muted-foreground" />
        </div>
        <h3 className="mt-6 text-xl font-semibold">
          {titleBengali} / {title}
        </h3>
        <p className="mt-2 text-center text-sm text-muted-foreground max-w-md">
          {descriptionBengali}
          <br />
          {description}
        </p>
        {onAction && actionLabel && (
          <Button onClick={onAction} className="mt-6">
            {actionLabelBengali} / {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
