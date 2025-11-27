// =====================================================
// REACT QUERY SETUP
// TanStack Query for optimal data fetching and caching
// =====================================================

import { QueryClient } from '@tanstack/react-query';

// Create a client
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 5 minutes cache for most data
      staleTime: 5 * 60 * 1000,
      // 10 minutes before refetch in background
      gcTime: 10 * 60 * 1000,
      // Retry on network failure
      retry: 3,
      // Refetch on window focus for critical data
      refetchOnWindowFocus: true,
      // Don't refetch on reconnect if data is fresh
      refetchOnReconnect: 'always',
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
    },
  },
});

// Query Keys Factory
export const queryKeys = {
  // Dashboard
  dashboard: {
    stats: (tenantId: string) => ['dashboard', 'stats', tenantId] as const,
  },

  // Products
  products: {
    all: (tenantId: string) => ['products', tenantId] as const,
    lists: (tenantId: string) => ['products', 'list', tenantId] as const,
    list: (tenantId: string, filters: Record<string, any>) =>
      ['products', 'list', tenantId, filters] as const,
    details: (tenantId: string, id: string) =>
      ['products', 'detail', tenantId, id] as const,
    search: (tenantId: string, query: string, language: string) =>
      ['products', 'search', tenantId, query, language] as const,
    lowStock: (tenantId: string) => ['products', 'low-stock', tenantId] as const,
  },

  // Orders
  orders: {
    all: (tenantId: string) => ['orders', tenantId] as const,
    lists: (tenantId: string) => ['orders', 'list', tenantId] as const,
    list: (tenantId: string, filters: Record<string, any>) =>
      ['orders', 'list', tenantId, filters] as const,
    details: (tenantId: string, id: string) =>
      ['orders', 'detail', tenantId, id] as const,
    sync: (tenantId: string) => ['orders', 'sync', tenantId] as const,
  },

  // Customers
  customers: {
    all: (tenantId: string) => ['customers', tenantId] as const,
    lists: (tenantId: string) => ['customers', 'list', tenantId] as const,
    list: (tenantId: string, filters: Record<string, any>) =>
      ['customers', 'list', tenantId, filters] as const,
    details: (tenantId: string, id: string) =>
      ['customers', 'detail', tenantId, id] as const,
    search: (tenantId: string, phone: string) =>
      ['customers', 'search', tenantId, phone] as const,
  },

  // POS
  pos: {
    session: (tenantId: string, id: string) => ['pos', 'session', tenantId, id] as const,
    sessions: (tenantId: string) => ['pos', 'sessions', tenantId] as const,
  },

  // Analytics
  analytics: {
    sales: (tenantId: string, dateRange: { start: string; end: string }) =>
      ['analytics', 'sales', tenantId, dateRange] as const,
    inventory: (tenantId: string) => ['analytics', 'inventory', tenantId] as const,
  },

  // Notifications
  notifications: {
    all: (tenantId: string, userId: string) => ['notifications', tenantId, userId] as const,
    unread: (tenantId: string, userId: string) =>
      ['notifications', 'unread', tenantId, userId] as const,
  },
};

// API Fetch Helpers
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  // Get auth token from Supabase session
  const getAuthToken = async () => {
    if (typeof window === 'undefined') return null;

    try {
      // Import Supabase client dynamically to avoid circular dependencies
      const { createClient } = await import('@/lib/supabase/client');
      const supabase = createClient();

      // Get the current session
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Error getting session for API call:', error);
        return null;
      }

      // Return the access token (JWT)
      return session?.access_token || null;
    } catch (error) {
      console.error('Error in getAuthToken:', error);
      return null;
    }
  };

  const token = await getAuthToken();

  // Log auth status for debugging
  if (!token) {
    console.warn('⚠️ No auth token found for API call:', url);
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || error.error || `API Error: ${response.statusText}`);
  }

  return response.json();
}

// Fetch Functions
export const api = {
  // Dashboard
  dashboard: {
    getStats: (tenantId: string) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/dashboard/stats`
      ),
    refreshStats: (tenantId: string, dateRange: { start: string; end: string }) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/dashboard/refresh`,
        {
          method: 'POST',
          body: JSON.stringify({ date_range: dateRange }),
        }
      ),
  },

  // Products
  products: {
    getAll: (tenantId: string, filters?: Record<string, any>) => {
      const params = new URLSearchParams(filters || {});
      return fetchApi<{ products: any[]; total: number; page: number; limit: number }>(
        `${API_BASE}/${tenantId}/products?${params.toString()}`
      );
    },
    getOne: (tenantId: string, id: string) =>
      fetchApi<any>(
        `${API_BASE}/${tenantId}/products/${id}`
      ),
    search: (tenantId: string, query: string, language: string) =>
      fetchApi<any[]>(
        `${API_BASE}/${tenantId}/products/search?q=${encodeURIComponent(query)}&lang=${language}`
      ),
    create: (tenantId: string, product: any) =>
      fetchApi<any>(
        `${API_BASE}/${tenantId}/products`,
        {
          method: 'POST',
          body: JSON.stringify(product),
        }
      ),
    update: (tenantId: string, id: string, updates: any) =>
      fetchApi<any>(
        `${API_BASE}/${tenantId}/products/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      ),
    delete: (tenantId: string, id: string) =>
      fetchApi<{ success: boolean }>(
        `${API_BASE}/${tenantId}/products/${id}`,
        { method: 'DELETE' }
      ),
    bulkImport: (tenantId: string, products: any[]) =>
      fetchApi<any>(
        `${API_BASE}/${tenantId}/products/bulk`,
        {
          method: 'POST',
          body: JSON.stringify({ products, format: 'json' }),
        }
      ),
  },

  // Orders
  orders: {
    getAll: (tenantId: string, filters?: Record<string, any>) => {
      const params = new URLSearchParams(filters || {});
      return fetchApi<{ success: boolean; data: any[]; pagination: any }>(
        `${API_BASE}/${tenantId}/orders?${params.toString()}`
      );
    },
    getOne: (tenantId: string, id: string) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/orders/${id}`
      ),
    create: (tenantId: string, order: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/orders`,
        {
          method: 'POST',
          body: JSON.stringify(order),
        }
      ),
    update: (tenantId: string, id: string, updates: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/orders/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      ),
    sync: (tenantId: string, orders: any[]) =>
      fetchApi<{ success: boolean; results: any[] }>(
        `${API_BASE}/${tenantId}/orders/sync`,
        {
          method: 'POST',
          body: JSON.stringify({ orders }),
        }
      ),
  },

  // Customers
  customers: {
    getAll: (tenantId: string, filters?: Record<string, any>) => {
      const params = new URLSearchParams(filters || {});
      return fetchApi<{ success: boolean; data: any[] }>(
        `${API_BASE}/${tenantId}/customers?${params.toString()}`
      );
    },
    getOne: (tenantId: string, id: string) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/customers/${id}`
      ),
    search: (tenantId: string, phone: string) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/customers/search?phone=${encodeURIComponent(phone)}`
      ),
    create: (tenantId: string, customer: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/customers`,
        {
          method: 'POST',
          body: JSON.stringify(customer),
        }
      ),
    update: (tenantId: string, id: string, updates: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/customers/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(updates),
        }
      ),
  },

  // POS
  pos: {
    startSession: (tenantId: string, data: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/pos/session`,
        {
          method: 'POST',
          body: JSON.stringify(data),
        }
      ),
    closeSession: (tenantId: string, id: string, data: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/pos/session/${id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(data),
        }
      ),
    quickSale: (tenantId: string, sale: any) =>
      fetchApi<{ success: boolean; data: any }>(
        `${API_BASE}/${tenantId}/pos/sale`,
        {
          method: 'POST',
          body: JSON.stringify(sale),
        }
      ),
  },

  // Analytics
  analytics: {
    getSales: (tenantId: string, dateRange: { start: string; end: string }) =>
      fetchApi<{ success: boolean; analytics: any }>(
        `${API_BASE}/${tenantId}/analytics/sales?start=${dateRange.start}&end=${dateRange.end}`
      ),
    getInventory: (tenantId: string) =>
      fetchApi<{ success: boolean; analytics: any }>(
        `${API_BASE}/${tenantId}/analytics/inventory`
      ),
  },

  // Notifications
  notifications: {
    getAll: (tenantId: string, userId: string, unreadOnly: boolean = false) => {
      const url = `${API_BASE}/${tenantId}/notifications${unreadOnly ? '?unread=true' : ''}`;
      return fetchApi<{ success: boolean; data: any[] }>(url);
    },
    markAsRead: (tenantId: string, id: string) =>
      fetchApi<{ success: boolean }>(
        `${API_BASE}/${tenantId}/notifications/${id}/read`,
        { method: 'PATCH' }
      ),
  },
};

// Optimistic Update Helper
export function optimisticUpdate<T>(
  queryKey: any[],
  updater: (oldData: T) => T
) {
  return {
    onMutate: async (variables: any) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<T>(queryKey);

      // Optimistically update to the new value
      queryClient.setQueryData<T>(queryKey, (old) => updater(old || ({} as T)));

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (err: any, variables: any, context: any) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      queryClient.setQueryData(queryKey, context?.previousData);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey });
    },
  };
}
