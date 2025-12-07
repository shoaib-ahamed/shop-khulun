"use client"

import * as React from "react"
import { AppSidebar } from "@/components/shared/sidebar"
import { AppHeader } from "@/components/shared/header"
import { BottomNav } from "@/components/shared/bottom-nav"
import { OfflineSyncStatus } from "@/components/shared/offline-status"

export function DashboardLayout({ children, tenantId }: { children: React.ReactNode; tenantId?: string }) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="hidden md:flex">
        <AppSidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />
      </div>
      <div className="flex flex-1 flex-col overflow-hidden pb-16 md:pb-0">
        <AppHeader tenantId={tenantId} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
      <BottomNav />
      <OfflineSyncStatus />
    </div>
  )
}
