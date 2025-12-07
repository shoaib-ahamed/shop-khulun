import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';
import { CloudCog } from 'lucide-react';

// GET single product
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
        // TEMPORARY: Disable auth check for demo

        console.log('tenant', tenant);
        console.log('id', id);

        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Demo mode - no auth required
        const supabase = createSupabaseServerClient();

        console.log('tenant', tenant);
        console.log('id', id);

        const { data, error } = await supabase
            .from('products')
            .select('*, categories(name_en)')
            .eq('tenant_id', tenant)
            .eq('id', id)
            .single();

        console.log('data', data);

        if (error) throw error;

        console.log('mappedProduct', data);

        // Map database columns to frontend Product interface
        const mappedProduct = {
            ...data,
            name: data.name_en,
            quantity: data.stock_quantity,
            category: data.categories?.name_en || data.category_id,
            image: data.images?.[0] ?? null,
            status: data.is_active ? 'active' : 'inactive',
        };

        return NextResponse.json(mappedProduct);
    } catch (error: any) {
        console.error('Get product error:', error);
        return NextResponse.json(
            { error: error.message || 'Product not found' },
            { status: 404 }
        );
    }
}

// PUT update product
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string; id: string }> }
) {
    try {
        const { tenant, id } = await params;
        // TEMPORARY: Disable auth check for demo
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Demo mode - no auth required
        const supabase = createSupabaseServerClient();
        const body = await request.json();

        // Map frontend fields to DB columns
        const { category, image, sku, status, price, quantity, name, ...rest } = body;

        console.log('body', body);

        const updateData: any = {
            ...rest,
        };

        if (name !== undefined) updateData.name_en = name;
        if (price !== undefined) updateData.price = price;
        if (quantity !== undefined) updateData.stock_quantity = quantity;
        if (sku !== undefined) updateData.sku = sku;
        if (status !== undefined) updateData.is_active = status === 'active';
        if (image !== undefined) updateData.images = image ? [image] : [];

        // Handle category lookup if provided
        if (category !== undefined) {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);
            if (isUuid) {
                updateData.category_id = category;
            } else {
                const { data: catData } = await supabase
                    .from('categories')
                    .select('id')
                    .eq('tenant_id', tenant)
                    .ilike('name_en', category)
                    .single();
                if (catData) updateData.category_id = catData.id;
            }
        }

        const { data, error } = await supabase
            .from('products')
            .update(updateData)
            .eq('tenant_id', tenant)
            .eq('id', id)
            .select('*, categories(name_en)')
            .single();

        if (error) throw error;

        // Map response to frontend format
        const mappedProduct = {
            ...data,
            name: data.name_en,
            quantity: data.stock_quantity,
            category: data.categories?.name_en || data.category_id,
            image: data.image_url,
            status: data.is_active ? 'active' : 'inactive',
        };

        return NextResponse.json(mappedProduct);
    } catch (error: any) {
        console.error('Update product error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to update product' },
            { status: 500 }
        );
    }
}

// DELETE product
export async function DELETE(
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

        const { error } = await supabase
            .from('products')
            .delete()
            .eq('tenant_id', tenant)
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Delete product error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to delete product' },
            { status: 500 }
        );
    }
}
