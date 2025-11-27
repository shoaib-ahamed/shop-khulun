import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { inngest } from '@/lib/ingest';

// Types
interface POSSaleData {
    customer_id?: string;
    payment_method: string;
    discount?: number;
    notes?: string;
    items: Array<{
        product_id: string;
        quantity: number;
        price: number;
    }>;
}

interface POSSaleResponse {
    id: string;
    subtotal: number;
    discount: number;
    total: number;
    status: string;
    created_at: string;
}

// API function
async function createPOSSale(saleData: POSSaleData): Promise<POSSaleResponse> {
    return api.post<POSSaleResponse>('/pos/sale', saleData);
}

// Hook
export function useCreatePOSSale() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createPOSSale,
        onSuccess: (sale) => {
            // Invalidate relevant queries
            queryClient.invalidateQueries({ queryKey: ['products'] });
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });

            // Send Inngest event for order notifications
            inngest.send({
                name: 'order.created',
                data: {
                    order_id: sale.id,
                    total: sale.total,
                    source: 'pos',
                },
            });
        },
    });
}
