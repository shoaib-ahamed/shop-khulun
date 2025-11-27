import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

// GET user notifications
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

        const unreadOnly = searchParams.get('unread') === 'true';

        let query = supabase
            .from('notifications')
            .select('*')
            .eq('tenant_id', tenant)
            .order('created_at', { ascending: false })
            .limit(50);

        if (unreadOnly) {
            query = query.eq('read', false);
        }

        const { data, error } = await query;

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Get notifications error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch notifications' },
            { status: 500 }
        );
    }
}

// POST mark notification as read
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
        const body = await request.json();
        const { notification_id } = body;

        const { data, error } = await supabase
            .from('notifications')
            .update({ read: true })
            .eq('tenant_id', tenant)
            .eq('id', notification_id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(data);
    } catch (error: any) {
        console.error('Mark notification read error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to mark notification as read' },
            { status: 500 }
        );
    }
}
