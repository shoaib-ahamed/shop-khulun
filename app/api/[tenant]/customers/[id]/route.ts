import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

// GET single customer
export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
        // TEMPORARY: Disable auth check for demo
        // In production, re-enable the auth check below
        /*
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const supabase = createSupabaseServerClient(token);
        */

        // Demo mode - no auth required
        const supabase = createSupabaseServerClient();

        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('tenant_id', tenant)
            .eq('id', id)
            .single();

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Get customer error:', error);
        return NextResponse.json(
            { error: error.message || 'Customer not found' },
            { status: 404 }
        );
    }
}

// PUT update customer
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
        // TEMPORARY: Disable auth check for demo
        // In production, re-enable the auth check below
        /*
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const supabase = createSupabaseServerClient(token);
        */

        // Demo mode - no auth required
        const supabase = createSupabaseServerClient();
        const body = await request.json();

        const { data, error } = await supabase
            .from('customers')
            .update(body)
            .eq('tenant_id', tenant)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Update customer error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update customer' },
            { status: 500 }
        );
    }
}

// DELETE customer
export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
        // TEMPORARY: Disable auth check for demo
        // In production, re-enable the auth check below
        /*
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const supabase = createSupabaseServerClient(token);
        */

        // Demo mode - no auth required
        const supabase = createSupabaseServerClient();

        const { error } = await supabase
            .from('customers')
            .delete()
            .eq('tenant_id', tenant)
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Delete customer error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete customer' },
            { status: 500 }
        );
    }
}
