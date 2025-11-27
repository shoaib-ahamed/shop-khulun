'use client';

// =====================================================
// ORDERS HOOKS
// Custom hooks for order management with React Query
// =====================================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, queryKeys } from '@/lib/react-query';
import { InngestClient } from '@/lib/inngest/functions';
import { toast } from 'sonner';

// Get all orders
export function useOrders(tenantId: string, filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.orders.list(tenantId, filters || {}),
    queryFn: () => api.orders.getAll(tenantId, filters),
    enabled: !!tenantId,
  });
}

// Get single order
export function useOrder(tenantId: string, id: string) {
  return useQuery({
    queryKey: queryKeys.orders.details(tenantId, id),
    queryFn: () => api.orders.getOne(tenantId, id),
    enabled: !!tenantId && !!id,
  });
}

// Create order
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tenantId, order }: { tenantId: string; order: any }) =>
      api.orders.create(tenantId, order),
    onMutate: async ({ tenantId, order }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.orders.all(tenantId) });

      // Snapshot the previous value
      const previousOrders = queryClient.getQueryData(queryKeys.orders.all(tenantId));

      // Optimistically update to the new order
      queryClient.setQueryData(queryKeys.orders.all(tenantId), (old: any) => ({
        ...old,
        data: [order, ...(old?.data || [])],
      }));

      return { previousOrders };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(queryKeys.orders.all(variables.tenantId), context?.previousOrders);
      toast.error('Failed to create order');
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all(variables.tenantId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats(variables.tenantId) });

      // Send notification
      InngestClient.sendNotification({
        tenantId: variables.tenantId,
        type: 'order_new',
        title: 'New Order',
        message: `Order #${data.data.order_number} created`,
        icon: 'ShoppingBag',
        color: '#10B981',
      });

      toast.success('Order created successfully');
    },
  });
}

// Update order
export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tenantId,
      id,
      updates,
    }: {
      tenantId: string;
      id: string;
      updates: any;
    }) => api.orders.update(tenantId, id, updates),
    onMutate: async ({ tenantId, id, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.orders.details(tenantId, id) });
      await queryClient.cancelQueries({ queryKey: queryKeys.orders.all(tenantId) });

      // Snapshot the previous value
      const previousOrder = queryClient.getQueryData(queryKeys.orders.details(tenantId, id));

      // Optimistically update
      queryClient.setQueryData(queryKeys.orders.details(tenantId, id), (old: any) => ({
        ...old,
        data: {
          ...old?.data,
          ...updates,
        },
      }));

      return { previousOrder };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(
        queryKeys.orders.details(variables.tenantId, variables.id),
        context?.previousOrder
      );
      toast.error('Failed to update order');
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.details(variables.tenantId, variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all(variables.tenantId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats(variables.tenantId) });

      // Send notification
      InngestClient.sendNotification({
        tenantId: variables.tenantId,
        type: 'order_status',
        title: 'Order Updated',
        message: `Order #${data.data.order_number} status changed`,
        icon: 'Package',
        color: '#3B82F6',
      });

      toast.success('Order updated successfully');
    },
  });
}

// Sync offline orders
export function useSyncOfflineOrders() {
  return useMutation({
    mutationFn: ({ tenantId, orders }: { tenantId: string; orders: any[] }) =>
      api.orders.sync(tenantId, orders),
    onSuccess: (data, variables) => {
      const { synced, failed } = data;

      if (synced > 0) {
        toast.success(`Successfully synced ${synced} orders`);
      }

      if (failed > 0) {
        toast.error(`Failed to sync ${failed} orders`);
      }

      // Trigger Inngest background job for complex processing
      if (synced > 0) {
        InngestClient.syncOfflineOrders({
          tenantId: variables.tenantId,
          userId: '', // TODO: Get from auth
          orders: variables.orders,
        });
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to sync offline orders');
    },
  });
}

// Quick sale (POS)
export function useQuickSale() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tenantId, sale }: { tenantId: string; sale: any }) =>
      api.pos.quickSale(tenantId, sale),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all(variables.tenantId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats(variables.tenantId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all(variables.tenantId) });

      toast.success('Sale completed successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to complete sale');
    },
  });
}
