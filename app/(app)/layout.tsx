import { headers } from "next/headers"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { AuthErrorListener } from "@/components/auth/auth-error-listener"

import { TenantProvider } from "@/context/tenant-context"

export default async function AppLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const headersList = await headers()
    const tenantId = headersList.get("x-tenant-id") || ""
    console.log('AppLayout tenantId:', tenantId)

    return (
        <TenantProvider initialTenantId={tenantId}>
            <DashboardLayout tenantId={tenantId}>
                <AuthErrorListener />
                {children}
            </DashboardLayout>
        </TenantProvider>
    )
}
