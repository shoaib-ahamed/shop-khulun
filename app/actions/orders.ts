'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';

export async function createOrder(
  tenantId: string,
  orderData: {
    customer_id?: string;
    items: Array<{
      product_id: string;
      quantity: number;
      price: number;
    }>;
    total: number;
    payment_method?: string;
    notes?: string;
  },
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    // Start a transaction
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          tenant_id: tenantId,
          customer_id: orderData.customer_id,
          total: orderData.total,
          payment_method: orderData.payment_method,
          notes: orderData.notes,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (orderError) {
      throw orderError;
    }

    // Insert order items
    const orderItems = orderData.items.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      throw itemsError;
    }

    // Update product quantities
    for (const item of orderData.items) {
      await supabase.rpc('decrement_product_stock', {
        p_product_id: item.product_id,
        p_quantity: item.quantity,
      });
    }

    // Revalidate cache
    revalidateTag(`orders-${tenantId}`);
    revalidateTag(`dashboard-${tenantId}`);
    revalidatePath('/(app)/orders');
    revalidatePath('/(app)/dashboard');

    return { success: true, data: order };
  } catch (error: any) {
    console.error('Create order error:', error);
    return { success: false, error: error.message };
  }
}

export async function updateOrderStatus(
  tenantId: string,
  orderId: string,
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled',
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Revalidate cache
    revalidateTag(`orders-${tenantId}`);
    revalidateTag(`order-${tenantId}-${orderId}`);
    revalidatePath('/(app)/orders');

    return { success: true, data };
  } catch (error: any) {
    console.error('Update order status error:', error);
    return { success: false, error: error.message };
  }
}

export async function processPOSSale(
  tenantId: string,
  saleData: {
    items: Array<{
      product_id: string;
      quantity: number;
      price: number;
    }>;
    total: number;
    payment_method: string;
    customer_phone?: string;
  },
  authToken: string
) {
  try {
    const supabase = createSupabaseServerClient(authToken);

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([
        {
          tenant_id: tenantId,
          total: saleData.total,
          payment_method: saleData.payment_method,
          status: 'completed',
        },
      ])
      .select()
      .single();

    if (orderError) {
      throw orderError;
    }

    // Insert order items and update stock
    for (const item of saleData.items) {
      // Insert order item
      await supabase.from('order_items').insert([
        {
          order_id: order.id,
          product_id: item.product_id,
          quantity: item.quantity,
          price: item.price,
        },
      ]);

      // Decrement stock
      await supabase.rpc('decrement_product_stock', {
        p_product_id: item.product_id,
        p_quantity: item.quantity,
      });
    }

    // Create POS session record
    await supabase.from('pos_sessions').insert([
      {
        tenant_id: tenantId,
        order_id: order.id,
        total: saleData.total,
        payment_method: saleData.payment_method,
        status: 'completed',
      },
    ]);

    // Revalidate cache
    revalidateTag(`orders-${tenantId}`);
    revalidateTag(`products-${tenantId}`);
    revalidateTag(`dashboard-${tenantId}`);
    revalidatePath('/(app)/pos');
    revalidatePath('/(app)/dashboard');

    return { success: true, data: order };
  } catch (error: any) {
    console.error('Process POS sale error:', error);
    return { success: false, error: error.message };
  }
}
