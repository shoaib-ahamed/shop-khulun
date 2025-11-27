import { useQuery, useMutation, useQueryClient, UseQueryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
export interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number;
    category: string;
    low_stock_threshold: number;
    tenant_id: string;
    created_at: string;
    updated_at: string;
    sku?: string;
    image?: string;
    status?: string;
}

interface ProductsResponse {
    products: Product[];
    total: number;
    page: number;
    limit: number;
}

interface CreateProductData {
    name: string;
    price: number;
    quantity: number;
    category: string;
    low_stock_threshold?: number;
}

// Query keys
const productKeys = {
    all: ['products'] as const,
    lists: () => [...productKeys.all, 'list'] as const,
    list: (tenantId: string, page: number, search?: string, category?: string) =>
        [...productKeys.lists(), { tenantId, page, search, category }] as const,
    details: () => [...productKeys.all, 'detail'] as const,
    detail: (tenantId: string, id: string) => [...productKeys.details(), { tenantId, id }] as const,
};

// API functions
async function fetchProducts(
    tenantId: string,
    page: number = 1,
    search?: string,
    category?: string
): Promise<ProductsResponse> {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
    });
    if (search) params.append('search', search);
    if (category) params.append('category', category);

    return api.get<ProductsResponse>(`/products?${params.toString()}`, { tenantId });
}

async function fetchProduct(tenantId: string, id: string): Promise<Product> {
    return api.get<Product>(`/products/${id}`, { tenantId });
}

async function createProduct(tenantId: string, data: CreateProductData): Promise<Product> {
    return api.post<Product>('/products', data, { tenantId });
}

async function updateProduct(tenantId: string, id: string, data: Partial<Product>): Promise<Product> {
    return api.put<Product>(`/products/${id}`, data, { tenantId });
}

async function deleteProduct(tenantId: string, id: string): Promise<{ success: boolean }> {
    return api.delete<{ success: boolean }>(`/products/${id}`, { tenantId });
}

// Hooks
export function useProducts(
    tenantId: string,
    page: number = 1,
    search?: string,
    category?: string,
    options?: Omit<UseQueryOptions<ProductsResponse>, 'queryKey' | 'queryFn'>
) {
    return useQuery({
        queryKey: productKeys.list(tenantId, page, search, category),
        queryFn: () => fetchProducts(tenantId, page, search, category),
        staleTime: 5 * 60 * 1000, // 5 minutes
        enabled: !!tenantId,
        ...options,
    });
}

export function useProduct(tenantId: string, id: string) {
    return useQuery({
        queryKey: productKeys.detail(tenantId, id),
        queryFn: () => fetchProduct(tenantId, id),
        enabled: !!id && !!tenantId,
    });
}

export function useCreateProduct(tenantId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateProductData) => createProduct(tenantId, data),
        onSuccess: () => {
            // Invalidate and refetch products list
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}

export function useUpdateProduct(tenantId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<Product> }) =>
            updateProduct(tenantId, id, data),
        onSuccess: (updatedProduct) => {
            // Update cache for specific product
            queryClient.setQueryData(
                productKeys.detail(tenantId, updatedProduct.id),
                updatedProduct
            );
            // Invalidate lists
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
        },
    });
}

export function useDeleteProduct(tenantId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => deleteProduct(tenantId, id),
        onSuccess: () => {
            // Invalidate products list
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
        },
    });
}
