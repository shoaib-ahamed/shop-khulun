'use client';

// =====================================================
// CUSTOMERS HOOKS
// Custom hooks for customer management with React Query
// =====================================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, queryKeys } from '@/lib/react-query';
import { toast } from 'sonner';

// Get all customers
export function useCustomers(tenantId: string, filters?: Record<string, any>) {
    return useQuery({
        queryKey: queryKeys.customers.list(tenantId, filters || {}),
        queryFn: () => api.customers.getAll(tenantId, filters),
        enabled: !!tenantId,
    });
}

// Get single customer
export function useCustomer(tenantId: string, id: string) {
    return useQuery({
        queryKey: queryKeys.customers.details(tenantId, id),
        queryFn: () => api.customers.getOne(tenantId, id),
        enabled: !!tenantId && !!id,
    });
}

// Create customer
export function useCreateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ tenantId, customer }: { tenantId: string; customer: any }) =>
            api.customers.create(tenantId, customer),
        onMutate: async ({ tenantId, customer }) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: queryKeys.customers.all(tenantId) });

            // Snapshot the previous value
            const previousCustomers = queryClient.getQueryData(queryKeys.customers.all(tenantId));

            // Optimistically update
            queryClient.setQueryData(queryKeys.customers.all(tenantId), (old: any) => ({
                ...old,
                data: [customer, ...(old?.data || [])],
            }));

            return { previousCustomers };
        },
        onError: (err, variables, context) => {
            queryClient.setQueryData(queryKeys.customers.all(variables.tenantId), context?.previousCustomers);
            toast.error('Failed to create customer');
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.customers.all(variables.tenantId) });
            toast.success('Customer created successfully');
        },
    });
}

// Update customer
export function useUpdateCustomer() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            tenantId,
            id,
            updates,
        }: {
            tenantId: string;
            id: string;
            updates: any;
        }) => api.customers.update(tenantId, id, updates),
        onMutate: async ({ tenantId, id, updates }) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: queryKeys.customers.details(tenantId, id) });
            await queryClient.cancelQueries({ queryKey: queryKeys.customers.all(tenantId) });

            // Snapshot the previous value
            const previousCustomer = queryClient.getQueryData(queryKeys.customers.details(tenantId, id));

            // Optimistically update
            queryClient.setQueryData(queryKeys.customers.details(tenantId, id), (old: any) => ({
                ...old,
                data: {
                    ...old?.data,
                    ...updates,
                },
            }));

            return { previousCustomer };
        },
        onError: (err, variables, context) => {
            queryClient.setQueryData(
                queryKeys.customers.details(variables.tenantId, variables.id),
                context?.previousCustomer
            );
            toast.error('Failed to update customer');
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: queryKeys.customers.details(variables.tenantId, variables.id) });
            queryClient.invalidateQueries({ queryKey: queryKeys.customers.all(variables.tenantId) });
            toast.success('Customer updated successfully');
        },
    });
}
