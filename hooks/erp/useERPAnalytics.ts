import { useQuery } from '@powersync/react';

export const useERPAnalytics = () => {
    const query = useQuery(
        `SELECT * FROM analytics_daily WHERE tenant_id = ? ORDER BY date DESC LIMIT 30`,
        [process.env.NEXT_PUBLIC_TENANT_ID]
    );

    return {
        data: query.data,
        isLoading: query.isLoading,
        error: query.error,
    };
};
