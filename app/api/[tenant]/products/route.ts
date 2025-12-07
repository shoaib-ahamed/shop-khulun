import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';
import { createApiError, ErrorCode, parseApiError } from '@/lib/api-errors';
import { requireAuth } from '@/app/lib/auth-middleware';

// GET all products
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string }> }
) {
    try {
        const { tenant } = await params;

        console.log('From products route:', tenant);

        // Verify auth
        const { user, token } = await requireAuth(request, tenant);

        const supabase = createSupabaseServerClient(token);
        const { searchParams } = new URL(request.url);

        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const search = searchParams.get('search') || '';
        const category = searchParams.get('category') || '';

        let query = supabase
            .from('products')
            .select('*, categories(name_en)', { count: 'exact' })
            .eq('tenant_id', tenant);

        // Apply search filter
        if (search) {
            query = query.ilike('name_en', `%${search}%`);
        }

        // Apply category filter (by UUID or name)
        if (category) {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);
            if (isUuid) {
                query = query.eq('category_id', category);
            } else {
                query = query.ilike('categories.name_en', `%${category}%`);
            }
        }

        // Apply pagination after filters
        query = query.range((page - 1) * limit, page * limit - 1);

        const { data, error, count } = await query;
        // console.log('Data:', data);

        if (error) throw error;

        // Map database columns to frontend Product interface
        const mappedProducts = data?.map((p: any) => ({
            ...p,
            name: p.name_en,
            quantity: p.stock_quantity,
            category: p.categories?.name_en || p.category_id,
            image: p.images?.[0] ?? null,
            status: p.is_active ? 'active' : 'inactive',
        })) || [];

        // console.log('Mapped Products:', mappedProducts);

        return NextResponse.json({
            products: mappedProducts,
            total: count,
            page,
            limit,
        });
    } catch (error: any) {
        console.error('Get products error:', error);
        const apiError = parseApiError(error, 500, '/api/products');
        return NextResponse.json({ error: apiError }, { status: 500 });
    }
}

// POST create new product
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ tenant: string }> }
) {
    try {
        const { tenant } = await params;

        console.log("fron product post :", tenant)

        console.log("from route", { tenant })

        // Verify auth
        const { user, token } = await requireAuth(request, tenant);

        console.log('User after verification:', user);

        const supabase = createSupabaseServerClient(token);
        const body = await request.json();

        const { category, image, sku, status, price, quantity, name, ...rest } = body;


        console.log('Body:', body);

        // Validate required fields
        if (!name || price === undefined || price === null || quantity === undefined || quantity === null) {
            const error = createApiError(
                ErrorCode.VALIDATION_ERROR,
                'Name, price, and quantity are required',
                { name, price, quantity },
                `/api/${tenant}/products`
            );
            return NextResponse.json({ error }, { status: 400 });
        }

        // Map status to boolean
        const isActive = status === 'active';

        // Handle category lookup
        let categoryId = null;
        let categoryName = category;

        if (category) {
            const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(category);
            if (isUuid) {
                categoryId = category;
            } else {
                const { data: catData } = await supabase
                    .from('categories')
                    .select('id, name_en')
                    .eq('tenant_id', tenant)
                    .ilike('name_en', category)
                    .single();

                if (catData) {
                    categoryId = catData.id;
                    categoryName = catData.name_en;
                }
            }
        }

        const { data, error } = await supabase
            .from('products')
            .insert([
                {
                    ...rest,
                    tenant_id: tenant,
                    name_en: name,
                    price: price,
                    stock_quantity: quantity,
                    sku: sku,
                    is_active: isActive,
                    category_id: categoryId,
                    images: image ? [image] : [],
                    display_order: 0,
                    view_count: 0,
                    purchase_count: 0,
                    low_stock_threshold: 10,
                    track_inventory: true
                },
            ])
            .select()
            .single();

        if (error) throw error;

        // Map response to frontend format
        const mappedProduct = {
            ...data,
            name: data.name_en,
            quantity: data.stock_quantity,
            category: categoryName,
            image: data.images?.[0] ?? null,
            status: data.is_active ? 'active' : 'inactive',
        };

        return NextResponse.json(mappedProduct, { status: 201 });
    } catch (error: any) {
        console.error('Create product error:', error);
        const apiError = parseApiError(error, 500, '/api/products');
        return NextResponse.json({ error: apiError }, { status: 500 });
    }
}
