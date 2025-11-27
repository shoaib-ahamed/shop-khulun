import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

export async function POST(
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

        // Trigger a refresh of dashboard stats
        const { data, error } = await supabase.rpc('refresh_dashboard_stats', {
            p_tenant_id: tenant,
        });

        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error('Dashboard refresh error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to refresh dashboard' },
            { status: 500 }
        );
    }
}
