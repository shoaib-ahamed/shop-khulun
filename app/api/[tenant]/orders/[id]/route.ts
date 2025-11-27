import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

// GET single order
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
                    // TEMPORARY: Disable auth check for demo
            // const authHeader = request.headers.get('authorization');
                    // const token = authHeader?.replace('Bearer ', '');

            // if (!token) {
            //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            // }

                    // Demo mode - no auth required
            const supabase = createSupabaseServerClient();

        const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*), customers(*)')
            .eq('tenant_id', tenant)
            .eq('id', id)
            .single();

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Get order error:', error);
        return NextResponse.json(
            { error: error.message || 'Order not found' },
            { status: 404 }
        );
    }
}

// PATCH update order status
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
                    // TEMPORARY: Disable auth check for demo
            // const authHeader = request.headers.get('authorization');
                    // const token = authHeader?.replace('Bearer ', '');

            // if (!token) {
            //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            // }

                    // Demo mode - no auth required
            const supabase = createSupabaseServerClient();
        const body = await request.json();

        const { data, error } = await supabase
            .from('orders')
            .update({ status: body.status })
            .eq('tenant_id', tenant)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Update order error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update order' },
            { status: 500 }
        );
    }
}
