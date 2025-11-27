import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string }> }
) {
    try {
        const { tenant } = await params;
        // TEMPORARY: Disable auth check for demo
        // const authHeader = request.headers.get('authorization');
        // const token = authHeader?.replace('Bearer ', '');

        // if (!token) {
        //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        // }

        // Demo mode - no auth required
        const supabase = createSupabaseServerClient();

        const { data, error } = await supabase.rpc('get_dashboard_stats', {
            p_tenant_id: tenant,
        });

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Dashboard stats error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch dashboard stats' },
            { status: 500 }
        );
    }
}
