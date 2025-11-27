import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

// GET analytics data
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
        const { searchParams } = new URL(request.url);

        const startDate = searchParams.get('start_date');
        const endDate = searchParams.get('end_date');

        const { data, error } = await supabase.rpc('get_analytics_data', {
            p_tenant_id: tenant,
            p_start_date: startDate,
            p_end_date: endDate,
        });

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Analytics error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch analytics' },
            { status: 500 }
        );
    }
}
