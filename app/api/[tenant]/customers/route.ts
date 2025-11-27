import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient, getUserWithTenant } from '@/app/lib/supabase-server';
import { createApiError, ErrorCode, parseApiError } from '@/lib/api-errors';

// GET all customers
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string }> }
) {
    try {
        const { tenant } = await params;

        // Get and verify auth token
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            const error = createApiError(
                ErrorCode.UNAUTHORIZED,
                'Authentication required',
                null,
                `/api/${tenant}/customers`
            );
            return NextResponse.json({ error }, { status: 401 });
        }

        // Verify user and tenant
        let user;
        try {
            user = await getUserWithTenant(token);
        } catch (error: any) {
            const apiError = parseApiError(error, 401, `/api/${tenant}/customers`);
            return NextResponse.json({ error: apiError }, { status: 401 });
        }

        // Verify tenant match
        if (user.tenant_id !== tenant) {
            const error = createApiError(
                ErrorCode.FORBIDDEN,
                'Access denied: tenant mismatch',
                { userTenant: user.tenant_id, pathTenant: tenant },
                `/api/${tenant}/customers`
            );
            return NextResponse.json({ error }, { status: 403 });
        }

        const supabase = createSupabaseServerClient(token);
        const { searchParams } = new URL(request.url);

        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const search = searchParams.get('search') || '';

        let query = supabase
            .from('customers')
            .select('*', { count: 'exact' })
            .eq('tenant_id', tenant)
            .order('created_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);

        if (search) {
            query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%`);
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return NextResponse.json({
            customers: data,
            total: count,
            page,
            limit,
        });
    } catch (error: any) {
        console.error('Get customers error:', error);
        const apiError = parseApiError(error, 500, '/api/customers');
        return NextResponse.json({ error: apiError }, { status: 500 });
    }
}

// POST create new customer
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string }> }
) {
    try {
        const { tenant } = await params;

        // Get and verify auth token
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            const error = createApiError(
                ErrorCode.UNAUTHORIZED,
                'Authentication required',
                null,
                `/api/${tenant}/customers`
            );
            return NextResponse.json({ error }, { status: 401 });
        }

        // Verify user and tenant
        let user;
        try {
            user = await getUserWithTenant(token);
        } catch (error: any) {
            const apiError = parseApiError(error, 401, `/api/${tenant}/customers`);
            return NextResponse.json({ error: apiError }, { status: 401 });
        }

        // Verify tenant match
        if (user.tenant_id !== tenant) {
            const error = createApiError(
                ErrorCode.FORBIDDEN,
                'Access denied: tenant mismatch',
                { userTenant: user.tenant_id, pathTenant: tenant },
                `/api/${tenant}/customers`
            );
            return NextResponse.json({ error }, { status: 403 });
        }

        const supabase = createSupabaseServerClient(token);
        const body = await request.json();

        // Validate required fields
        if (!body.name || !body.phone) {
            const error = createApiError(
                ErrorCode.VALIDATION_ERROR,
                'Name and phone are required',
                { name: body.name, phone: body.phone },
                `/api/${tenant}/customers`
            );
            return NextResponse.json({ error }, { status: 400 });
        }

        const { data, error } = await supabase
            .from('customers')
            .insert([
                {
                    ...body,
                    tenant_id: tenant,
                },
            ])
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(data, { status: 201 });
    } catch (error: any) {
        console.error('Create customer error:', error);
        const apiError = parseApiError(error, 500, '/api/customers');
        return NextResponse.json({ error: apiError }, { status: 500 });
    }
}
