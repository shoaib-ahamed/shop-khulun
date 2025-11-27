'use client';

import { useQuery } from '@tanstack/react-query';
import { api, queryKeys } from '@/lib/react-query';
import { useTenant } from '@/context/tenant-context';

export function useInventoryStats() {
  const { tenantId } = useTenant();

  return useQuery({
    queryKey: queryKeys.analytics.inventory(tenantId!),
    queryFn: () => api.analytics.getInventory(tenantId!),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  });
}

export function useLowStockProducts() {
  const { tenantId } = useTenant();

  return useQuery({
    queryKey: queryKeys.products.lowStock(tenantId!),
    queryFn: () => api.products.getAll(tenantId!, { low_stock: true }),
    enabled: !!tenantId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 2 * 60 * 1000, // Refetch every 2 minutes
  });
}

export function useStockMovements(tenantId: string) {
  return useQuery({
    queryKey: queryKeys.analytics.inventory(tenantId),
    queryFn: () => api.analytics.getInventory(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
}
