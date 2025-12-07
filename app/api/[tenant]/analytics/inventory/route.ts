import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

// GET inventory levels
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string }> }
) {
    try {
        const { tenant } = await params;
                    // TEMPORARY: Disable auth check for demo
            // const authHeader = request.headers.get('authorization');
            //         const token = authHeader?.replace('Bearer ', '');

            // if (!token) {
            //     return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
            // }

                    // Demo mode - no auth required
            const supabase = createSupabaseServerClient();

        const { data, error } = await supabase
            .from('products')
            .select('id, name_en, stock_quantity, low_stock_threshold')
            .eq('tenant_id', tenant)
            .order('stock_quantity', { ascending: true });

        console.log({data})

        if (error) throw error;

        // Categorize by stock level with null checks
        const outOfStock = data.filter(p => p.stock_quantity === 0);
        const lowStock = data.filter(p =>
            p.stock_quantity > 0 &&
            p.stock_quantity <= (p.low_stock_threshold || 10)
        );
        const inStock = data.filter(p =>
            p.stock_quantity > (p.low_stock_threshold || 10)
        );

        console.log({outOfStock, lowStock, inStock})

        return NextResponse.json({
            low_stock: lowStock,
            out_of_stock: outOfStock,
            in_stock: inStock,
            total_products: data.length,
        });
    } catch (error: any) {
        console.error('Inventory analytics error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch inventory analytics' },
            { status: 500 }
        );
    }
}
