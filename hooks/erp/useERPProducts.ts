// Hook to fetch products using PowerSync for ERP components
import { useQuery } from '@powersync/react';
import powersync from '../../lib/powersync/client';

export const useERPProducts = () => {
    // PowerSync provides a query interface similar to React Query
    // The query key is the SQL statement; it will be cached and re-run on sync events
    const query = useQuery(
        `SELECT * FROM products WHERE tenant_id = ? ORDER BY name`,
        [process.env.NEXT_PUBLIC_TENANT_ID]
    );

    return {
        data: query.data,
        isLoading: query.isLoading,
        error: query.error,
        refetch: query.refetch,
    };
};
