"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { AuthErrorListener } from "@/components/auth/auth-error-listener"
import { useTenant } from "@/context/tenant-context"

export default function AppLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { tenantId, isLoading, error } = useTenant()

    // The TenantProvider from /app/providers.tsx automatically fetches tenantId
    // from user session/metadata. We just use it here.

    if (isLoading) {
        return <div className="p-8">Loading tenant...</div>
    }

    if (error) {
        return <div className="p-8 text-red-500">Error loading tenant: {error.message}</div>
    }

    if (!tenantId) {
        return <div className="p-8">No tenant found. Please log in.</div>
    }

    return (
        <DashboardLayout tenantId={tenantId}>
            <AuthErrorListener />
            {children}
        </DashboardLayout>
    )
}
