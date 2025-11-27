import { useQuery } from '@powersync/react';

export const useERPPOSProducts = () => {
    const query = useQuery(
        `SELECT * FROM products WHERE tenant_id = ? AND stock > 0 ORDER BY name`,
        [process.env.NEXT_PUBLIC_TENANT_ID]
    );

    return {
        data: query.data,
        isLoading: query.isLoading,
        error: query.error,
    };
};
