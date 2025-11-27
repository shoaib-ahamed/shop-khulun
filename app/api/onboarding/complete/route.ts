import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import type { UserProfileInsert } from '@/types/database'

export async function POST(request: Request) {
    try {
        const supabase = await createClient()

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser()

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const body = await request.json()
        console.log('Onboarding request body:', body)
        const { storeName, storeType, phone, email, subdomain, paymentMethods } = body

        if (!subdomain) {
            return NextResponse.json({ error: 'Subdomain is required' }, { status: 400 })
        }

        // 1. Create Tenant
        console.log('Creating tenant with data:', {
            name_en: storeName,
            subdomain: subdomain,
            owner_id: user.id,
        })

        const { data: tenant, error: tenantError } = await supabase
            .from('tenants')
            .insert({
                name_en: storeName,
                subdomain: subdomain,
                phone: phone,
                email: email || user.email,
                plan: 'free',
                currency: 'BDT',
                timezone: 'Asia/Dhaka',
                max_products: 50,
                max_orders_per_month: 100,
                max_users: 5,
                pos_enabled: true,
                online_store_enabled: true,
                trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
                theme: {
                    primaryColor: '#0f172a',
                    language: 'en'
                },
                settings: {}
            })
            .select()
            .single()

        console.log('Tenant creation result:', { tenant, tenantError })

        if (tenantError || !tenant) {
            console.error('Error creating tenant:', tenantError)
            return NextResponse.json(
                { error: tenantError?.message || 'Failed to create tenant' },
                { status: 400 }
            )
        }

        // Type assertion to help TypeScript understand tenant is not null
        const createdTenant = tenant as NonNullable<typeof tenant>

        // 2. Update user metadata with tenant_id (CRITICAL for middleware)
        const { error: updateError } = await supabase.auth.updateUser({
            data: {
                tenant_id: createdTenant.id,
                role: 'owner',
                store_name: storeName,
            }
        })

        if (updateError) {
            console.error('Error updating user metadata:', updateError)
            return NextResponse.json(
                { error: 'Failed to assign tenant to user' },
                { status: 400 }
            )
        }

        // 3. Create user_profiles record (for extended user data)
        const userProfileData: UserProfileInsert = {
            id: user.id,
            tenant_id: createdTenant.id,
            email: user.email!,
            full_name: user.user_metadata?.full_name || storeName + ' Owner',
            phone: phone,
            role: 'owner',
        }

        const { error: profileError } = await supabase
            .from('user_profiles')
            .insert(userProfileData as any)

        if (profileError) {
            console.error('Error creating user profile:', profileError)
            // Don't fail the request if profile creation fails
            // The user_metadata.tenant_id is the critical part
        }

        console.log('Onboarding completed successfully for tenant:', createdTenant.id)

        return NextResponse.json({
            success: true,
            tenantId: createdTenant.id,
            redirectTo: '/dashboard'
        })
    } catch (error: any) {
        console.error('Onboarding error:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}
