import { useQuery } from '@powersync/react';

export const useERPCustomers = () => {
    const query = useQuery(
        `SELECT * FROM customers WHERE tenant_id = ? ORDER BY name`,
        [process.env.NEXT_PUBLIC_TENANT_ID]
    );

    return {
        data: query.data,
        isLoading: query.isLoading,
        error: query.error,
    };
};
