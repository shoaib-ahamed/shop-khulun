'use client';

import { useQuery } from '@tanstack/react-query';
import { api, queryKeys } from '@/lib/react-query';
import { useTenant } from '@/context/tenant-context';

export function useDashboardStats() {
  const { tenantId } = useTenant();

  return useQuery({
    queryKey: queryKeys.dashboard.stats(tenantId!),
    queryFn: () => api.dashboard.getStats(tenantId!),
    enabled: !!tenantId,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
    staleTime: 60000, // Data is fresh for 1 minute
  });
}

export function useRefreshDashboard() {
  const { tenantId } = useTenant();

  return useQuery({
    queryKey: queryKeys.dashboard.stats(tenantId!),
    queryFn: () => api.dashboard.refreshStats(tenantId!, {
      start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      end: new Date().toISOString(),
    }),
    enabled: !!tenantId,
    staleTime: 0, // Always refetch
  });
}
