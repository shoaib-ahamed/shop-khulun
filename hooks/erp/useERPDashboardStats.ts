// Hook to fetch dashboard stats using PowerSync for ERP components
import { useQuery } from '@powersync/react';
import powersync from '../../lib/powersync/client';

export const useERPDashboardStats = () => {
    // Example query: fetch aggregated stats from analytics_daily table
    const query = useQuery(
        `SELECT SUM(total) as todayRevenue, COUNT(*) as ordersCount FROM orders WHERE tenant_id = ? AND created_at >= date('now', 'start of day')`,
        [process.env.NEXT_PUBLIC_TENANT_ID]
    );

    // You can extend this to fetch more metrics as needed
    return {
        data: query.data,
        isLoading: query.isLoading,
        error: query.error,
    };
};
