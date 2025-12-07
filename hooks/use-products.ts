'use client';

// =====================================================
// PRODUCTS HOOKS
// Custom hooks for product management with React Query
// =====================================================

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, queryKeys } from '@/lib/react-query';
import { toast } from 'sonner';
import { Product, CreateProductPayload } from '@/types/product';

// Get all products
export function useProducts(tenantId: string, filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.products.list(tenantId, filters || {}),
    queryFn: () => api.products.getAll(tenantId, filters),
    enabled: !!tenantId,
  });
}

// Get single product
export function useProduct(tenantId: string, id: string) {
  return useQuery({
    queryKey: queryKeys.products.details(tenantId, id),
    queryFn: () => api.products.getOne(tenantId, id),
    enabled: !!tenantId && !!id,
  });
}

// Search products
export function useProductSearch(
  tenantId: string,
  searchQuery: string,
  language: 'en' | 'bn' = 'en'
) {
  return useQuery({
    queryKey: queryKeys.products.list(tenantId, { search: searchQuery, language }),
    queryFn: () => api.products.getAll(tenantId, { search: searchQuery, language }),
    enabled: !!tenantId && !!searchQuery,
  });
}

// Create product
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    // UI passes { tenantId, product }
    mutationFn: ({ tenantId, product }: { tenantId: string; product: CreateProductPayload }) =>
      api.products.create(tenantId, product),
    onMutate: async ({ tenantId, product }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.products.all(tenantId) });

      // Snapshot previous value
      const previousProducts = queryClient.getQueryData(queryKeys.products.all(tenantId));

      // Optimistically update
      queryClient.setQueryData(queryKeys.products.all(tenantId), (old: any) => ({
        ...old,
        products: [product, ...(old?.products || [])],
      }));

      return { previousProducts };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(queryKeys.products.all(variables.tenantId), context?.previousProducts);
      toast.error('Failed to create product');
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all(variables.tenantId) });
      toast.success('Product created successfully');
    },
  });
}

// Update product
export function useUpdateProduct(tenantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) => api.products.update(tenantId, id, updates),
    onMutate: async ({ id, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.products.details(tenantId, id) });
      await queryClient.cancelQueries({ queryKey: queryKeys.products.all(tenantId) });

      // Snapshot the previous value
      const previousProduct = queryClient.getQueryData(queryKeys.products.details(tenantId, id));

      // Optimistically update
      queryClient.setQueryData(queryKeys.products.details(tenantId, id), (old: any) => ({
        ...old,
        ...updates,
      }));

      return { previousProduct };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(
        queryKeys.products.details(tenantId, variables.id),
        context?.previousProduct
      );
      toast.error('Failed to update product');
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.details(tenantId, variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all(tenantId) });
      toast.success('Product updated successfully');
    },
  });
}

// Delete product
export function useDeleteProduct(tenantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.products.delete(tenantId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.products.all(tenantId) });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      toast.success('Product deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete product');
    }
  });
}

