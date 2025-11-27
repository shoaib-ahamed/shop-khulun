import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
interface AnalyticsData {
    revenue: number;
    orders: number;
    customers: number;
    avg_order_value: number;
    revenue_trend: Array<{ date: string; value: number }>;
    top_products: Array<{ name: string; sales: number }>;
}

interface InventoryAnalytics {
    low_stock: Array<{ id: string; name: string; quantity: number; low_stock_threshold: number }>;
    out_of_stock: Array<{ id: string; name: string }>;
    in_stock: Array<{ id: string; name: string; quantity: number }>;
    total_products: number;
}

// Query keys
const analyticsKeys = {
    all: ['analytics'] as const,
    overview: (startDate?: string, endDate?: string) =>
        [...analyticsKeys.all, 'overview', { startDate, endDate }] as const,
    inventory: () => [...analyticsKeys.all, 'inventory'] as const,
};

// API functions
async function fetchAnalyticsOverview(
    startDate?: string,
    endDate?: string
): Promise<AnalyticsData> {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    return api.get<AnalyticsData>(
        `/analytics/overview?${params.toString()}`
    );
}

async function fetchInventoryAnalytics(): Promise<InventoryAnalytics> {
    return api.get<InventoryAnalytics>('/analytics/inventory');
}

// Hooks
export function useAnalyticsOverview(startDate?: string, endDate?: string) {
    return useQuery({
        queryKey: analyticsKeys.overview(startDate, endDate),
        queryFn: () => fetchAnalyticsOverview(startDate, endDate),
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
}

export function useInventoryAnalytics() {
    return useQuery({
        queryKey: analyticsKeys.inventory(),
        queryFn: fetchInventoryAnalytics,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}
