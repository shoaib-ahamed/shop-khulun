'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

export async function createProduct(
  tenantId: string,
  productData: {
    name: string;
    price: number;
    quantity: number;
    category: string;
    low_stock_threshold?: number;
    sku?: string;
    image?: string;
  },
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          ...productData,
          tenant_id: tenantId,
        },
      ])
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Revalidate products pages and cache
    revalidateTag(`products-${tenantId}`);
    revalidatePath('/(app)/admin-products');

    return { success: true, data };
  } catch (error: any) {
    console.error('Create product error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateProduct(
  tenantId: string,
  productId: string,
  updates: {
    name?: string;
    price?: number;
    quantity?: number;
    category?: string;
    low_stock_threshold?: number;
    sku?: string;
    image?: string;
    status?: string;
  },
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', productId)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Revalidate cache
    revalidateTag(`products-${tenantId}`);
    revalidateTag(`product-${tenantId}-${productId}`);
    revalidatePath('/(app)/admin-products');

    return { success: true, data };
  } catch (error: any) {
    console.error('Update product error:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteProduct(
  tenantId: string,
  productId: string,
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)
      .eq('tenant_id', tenantId);

    if (error) {
      throw error;
    }

    // Revalidate cache
    revalidateTag(`products-${tenantId}`);
    revalidateTag(`product-${tenantId}-${productId}`);
    revalidatePath('/(app)/admin-products');

    return { success: true };
  } catch (error: any) {
    console.error('Delete product error:', error);
    return { success: false, error: error.message };
  }
}

export async function bulkImportProducts(
  tenantId: string,
  products: Array<{
    name: string;
    price: number;
    quantity: number;
    category: string;
    low_stock_threshold?: number;
    sku?: string;
  }>,
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    const productsWithTenant = products.map((product) => ({
      ...product,
      tenant_id: tenantId,
    }));

    const { data, error } = await supabase
      .from('products')
      .insert(productsWithTenant)
      .select();

    if (error) {
      throw error;
    }

    // Revalidate cache
    revalidateTag(`products-${tenantId}`);
    revalidatePath('/(app)/admin-products');

    return { success: true, data, count: data?.length || 0 };
  } catch (error: any) {
    console.error('Bulk import error:', error);
    return { success: false, error: error.message };
  }
}
