import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
export interface Customer {
    id: string;
    name: string;
    phone: string;
    email?: string;
    address?: string;
    tenant_id: string;
    created_at: string;
    updated_at: string;
}

interface CustomersResponse {
    customers: Customer[];
    total: number;
    page: number;
    limit: number;
}

interface CreateCustomerData {
    name: string;
    phone: string;
    email?: string;
    address?: string;
}

// Query keys
const customerKeys = {
    all: ['customers'] as const,
    lists: () => [...customerKeys.all, 'list'] as const,
    list: (page: number, search?: string) =>
        [...customerKeys.lists(), { page, search }] as const,
    details: () => [...customerKeys.all, 'detail'] as const,
    detail: (id: string) => [...customerKeys.details(), id] as const,
};

// API functions
async function fetchCustomers(
    page: number = 1,
    search?: string
): Promise<CustomersResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
    });
    if (search) params.append('search', search);

    return api.get<CustomersResponse>(`/customers?${params.toString()}`);
}

async function fetchCustomer(id: string): Promise<Customer> {
    return api.get<Customer>(`/customers/${id}`);
}

async function createCustomer(data: CreateCustomerData): Promise<Customer> {
    return api.post<Customer>('/customers', data);
}

async function updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    return api.put<Customer>(`/customers/${id}`, data);
}

async function deleteCustomer(id: string): Promise<{ success: boolean }> {
    return api.delete<{ success: boolean }>(`/customers/${id}`);
}

// Hooks
export function useCustomers(page: number = 1, search?: string) {
    return useQuery({
        queryKey: customerKeys.list(page, search),
        queryFn: () => fetchCustomers(page, search),
        staleTime: 5 * 60 * 1000,
    });
}

export function useCustomer(id: string) {
    return useQuery({
        queryKey: customerKeys.detail(id),
        queryFn: () => fetchCustomer(id),
        enabled: !!id,
    });
}

export function useCreateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createCustomer,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}

export function useUpdateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Customer> }) =>
            updateCustomer(id, data),
        onSuccess: (updatedCustomer) => {
            queryClient.setQueryData(
                customerKeys.detail(updatedCustomer.id),
                updatedCustomer
            );
            queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
        },
    });
}

export function useDeleteCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteCustomer,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: customerKeys.lists() });
        },
    });
}
