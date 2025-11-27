// Hook to fetch orders using PowerSync for ERP components
import { useQuery } from '@powersync/react';
import { useMutation } from '@tanstack/react-query';
import powersync from '../../lib/powersync/client';

// Fetch all orders for the current tenant (simple version)
export const useERPOrders = () => {
    const query = useQuery(
        `SELECT * FROM orders WHERE tenant_id = ? ORDER BY created_at DESC`,
        [process.env.NEXT_PUBLIC_TENANT_ID]
    );

    return {
        data: query.data,
        isLoading: query.isLoading,
        error: query.error,
    };
};

// Update order status mutation
export const useERPUpdateOrderStatus = () => {
    const mutation = useMutation<{ success: boolean }, Error, { id: string; status: string }>({
        mutationFn: async ({ id, status }) => {
            // Simple update query; in real app handle errors & sync
            await powersync.execute(
                `UPDATE orders SET status = ? WHERE id = ? AND tenant_id = ?`,
                [status, id, process.env.NEXT_PUBLIC_TENANT_ID]
            );
            return { success: true };
        }
    });

    return mutation;
};
