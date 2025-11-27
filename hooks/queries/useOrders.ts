import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
export interface Order {
    id: string;
    customer_id: string;
    status: string;
    payment_method: string;
    subtotal: number;
    discount: number;
    total: number;
    notes?: string;
    source: string;
    tenant_id: string;
    created_at: string;
    updated_at: string;
}

export interface OrderItem {
    id: string;
    order_id: string;
    product_id: string;
    quantity: number;
    price: number;
    total: number;
}

interface OrdersResponse {
    orders: Order[];
    total: number;
    page: number;
    limit: number;
}

interface CreateOrderData {
    customer_id?: string;
    payment_method: string;
    subtotal: number;
    discount?: number;
    total: number;
    notes?: string;
    items: Array<{
        product_id: string;
        quantity: number;
        price: number;
    }>;
}

// Query keys
const orderKeys = {
    all: ['orders'] as const,
    lists: () => [...orderKeys.all, 'list'] as const,
    list: (page: number, status?: string) =>
        [...orderKeys.lists(), { page, status }] as const,
    details: () => [...orderKeys.all, 'detail'] as const,
    detail: (id: string) => [...orderKeys.details(), id] as const,
};

// API functions
async function fetchOrders(
    page: number = 1,
    status?: string
): Promise<OrdersResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
    });
    if (status) params.append('status', status);

    return api.get<OrdersResponse>(`/orders?${params.toString()}`);
}

async function fetchOrder(id: string): Promise<Order> {
    return api.get<Order>(`/orders/${id}`);
}

async function createOrder(data: CreateOrderData): Promise<Order> {
    return api.post<Order>('/orders', data);
}

async function updateOrderStatus(
    id: string,
    status: string
): Promise<Order> {
    return api.patch<Order>(`/orders/${id}`, { status });
}

// Hooks
export function useOrders(page: number = 1, status?: string) {
    return useQuery({
        queryKey: orderKeys.list(page, status),
        queryFn: () => fetchOrders(page, status),
        staleTime: 2 * 60 * 1000, // 2 minutes
    });
}

export function useOrder(id: string) {
    return useQuery({
        queryKey: orderKeys.detail(id),
        queryFn: () => fetchOrder(id),
        enabled: !!id,
    });
}

export function useCreateOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createOrder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
            queryClient.invalidateQueries({ queryKey: ['products'] });
        },
    });
}

export function useUpdateOrderStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            updateOrderStatus(id, status),
        onSuccess: (updatedOrder) => {
            queryClient.setQueryData(orderKeys.detail(updatedOrder.id), updatedOrder);
            queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
        },
    });
}
