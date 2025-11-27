import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
interface DashboardStats {
    today_sales: number;
    pending_orders: number;
    low_stock_products: number;
    new_customers_today: number;
}

// Query keys
const dashboardKeys = {
    all: ['dashboard'] as const,
    stats: () => [...dashboardKeys.all, 'stats'] as const,
};

// Fetch dashboard stats
async function fetchDashboardStats(): Promise<DashboardStats> {
    return api.get<DashboardStats>('/dashboard/stats');
}

// Refresh dashboard
async function refreshDashboard(): Promise<{ success: boolean }> {
    return api.post<{ success: boolean }>('/dashboard/refresh', {});
}

// Hooks
export function useDashboardStats() {
    return useQuery({
        queryKey: dashboardKeys.stats(),
        queryFn: fetchDashboardStats,
        staleTime: 2 * 60 * 1000, // 2 minutes
        refetchInterval: 30 * 1000, // Refetch every 30 seconds
    });
}

export function useRefreshDashboard() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: refreshDashboard,
        onSuccess: () => {
            // Invalidate dashboard stats to trigger refetch
            queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() });
        },
    });
}
