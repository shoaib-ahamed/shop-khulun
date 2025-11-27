// =====================================================
// OPTIMISTIC UPDATES HOOK
// Helper for implementing optimistic updates with rollback
// =====================================================

import { useQueryClient, useMutation, UseMutationOptions } from '@tanstack/react-query';
import { QueryKey, useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/api-errors';
import { toast } from 'sonner';

interface OptimisticConfig<TData, TVariables, TContext> {
  // Query keys for cache management
  queryKey: QueryKey;
  queryFn?: () => Promise<TData>;

  // Optimistic update function
  optimisticUpdate: (
    oldData: TData | undefined,
    variables: TVariables
  ) => TData;

  // Rollback function (optional, defaults to re-fetching)
  rollback?: (
    oldData: TData | undefined,
    error: ApiError
  ) => TData | undefined;

  // Success callback
  onSuccess?: (data: TData, variables: TVariables) => void;

  // Error callback
  onError?: (error: ApiError, variables: TVariables) => void;

  // Show toast notifications
  showToast?: boolean;

  // Success toast message
  successMessage?: string;

  // Error toast message
  errorMessage?: string;
}

/**
 * Hook for implementing optimistic updates with automatic rollback on error
 */
export function useOptimisticMutation<TData, TVariables, TContext = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  config: OptimisticConfig<TData, TVariables, TContext>
) {
  const queryClient = useQueryClient();

  const {
    queryKey,
    optimisticUpdate,
    rollback,
    onSuccess,
    onError,
    showToast = true,
    successMessage,
    errorMessage,
  } = config;

  return useMutation({
    mutationFn,
    onMutate: async (variables: TVariables) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<TData>(queryKey);

      // Optimistically update to the new value
      queryClient.setQueryData<TData>(queryKey, (old) =>
        optimisticUpdate(old, variables)
      );

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (error: ApiError, variables: TVariables, context: any) => {
      // If we have a custom rollback function, use it
      if (rollback && context?.previousData !== undefined) {
        const rolledBackData = rollback(context.previousData, error);

        if (rolledBackData !== undefined) {
          queryClient.setQueryData(queryKey, rolledBackData);
        } else {
          // Rollback to the previous value
          queryClient.setQueryData(queryKey, context.previousData);
        }
      } else if (context?.previousData !== undefined) {
        // Default rollback: restore previous data
        queryClient.setQueryData(queryKey, context.previousData);
      }

      // Show error toast
      if (showToast) {
        toast.error(errorMessage || error.message);
      }

      // Call custom error handler
      onError?.(error, variables);
    },
    onSuccess: (data: TData, variables: TVariables) => {
      // Show success toast
      if (showToast) {
        toast.success(successMessage || 'Success!');
      }

      // Call custom success handler
      onSuccess?.(data, variables);
    },
    // Always refetch after error or success
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

/**
 * Hook for implementing list updates with optimistic updates
 */
export function useOptimisticListMutation<
  TItem extends { id: string },
  TVariables
>(
  mutationFn: (variables: TVariables) => Promise<TItem>,
  config: {
    queryKey: QueryKey;
    getItemId: (variables: TVariables) => string;
    optimisticUpdate?: (
      oldItems: TItem[],
      variables: TVariables
    ) => TItem[];
    showToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
) {
  const queryClient = useQueryClient();
  const { queryKey, getItemId, optimisticUpdate, showToast = true, successMessage, errorMessage } = config;

  return useOptimisticMutation<TItem[], TVariables>(
    mutationFn,
    {
      queryKey,
      optimisticUpdate: (oldItems = [], variables) => {
        // If custom update provided, use it
        if (optimisticUpdate) {
          return optimisticUpdate(oldItems, variables);
        }

        // Default: add new item to list
        const newItemId = getItemId(variables);

        // Create a temporary optimistic item
        // In practice, mutationFn should return the actual item
        const optimisticItem: TItem = {
          id: newItemId,
          // Add default values or extract from variables
          ...(variables as any),
        } as TItem;

        return [...oldItems, optimisticItem];
      },
      showToast,
      successMessage,
      errorMessage,
    }
  );
}

/**
 * Hook for implementing item updates with optimistic updates
 */
export function useOptimisticItemMutation<
  TItem extends { id: string },
  TVariables
>(
  mutationFn: (variables: TVariables) => Promise<TItem>,
  config: {
    queryKey: QueryKey;
    getItemId: (variables: TVariables) => string;
    optimisticUpdate?: (
      oldItem: TItem | undefined,
      variables: TVariables
    ) => TItem;
    showToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
) {
  const queryClient = useQueryClient();
  const { queryKey, getItemId, optimisticUpdate, showToast = true, successMessage, errorMessage } = config;

  return useOptimisticMutation<TItem, TVariables>(
    mutationFn,
    {
      queryKey,
      optimisticUpdate: (oldItem, variables) => {
        // If custom update provided, use it
        if (optimisticUpdate) {
          return optimisticUpdate(oldItem, variables);
        }

        // Default: merge variables into existing item
        const itemId = getItemId(variables);

        if (oldItem && oldItem.id === itemId) {
          return { ...oldItem, ...(variables as any) };
        }

        // If item doesn't exist, create it
        return {
          id: itemId,
          ...(variables as any),
        } as TItem;
      },
      showToast,
      successMessage,
      errorMessage,
    }
  );
}

/**
 * Hook for implementing delete operations with optimistic updates
 */
export function useOptimisticDeleteMutation<TItem extends { id: string }>(
  mutationFn: (id: string) => Promise<{ success: boolean }>,
  config: {
    queryKey: QueryKey;
    getItemId: (variables: any) => string;
    showToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
) {
  const queryClient = useQueryClient();
  const { queryKey, getItemId, showToast = true, successMessage, errorMessage } = config;

  return useOptimisticMutation<TItem[], { id: string }>(
    async ({ id }) => {
      const result = await mutationFn(id);
      if (!result.success) {
        throw new Error('Delete failed');
      }
      // Return a dummy item, we'll remove it in optimisticUpdate
      return { id } as TItem;
    },
    {
      queryKey,
      optimisticUpdate: (oldItems = [], { id }) => {
        return oldItems.filter((item) => item.id !== id);
      },
      rollback: (oldItems = [], error) => {
        // Just return old items on error
        return oldItems;
      },
      showToast,
      successMessage: successMessage || 'Deleted successfully',
      errorMessage: errorMessage || 'Failed to delete',
    }
  );
}

/**
 * Hook for batch operations with optimistic updates
 */
export function useOptimisticBatchMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  config: {
    queryKey: QueryKey;
    optimisticUpdate: (
      oldData: TData | undefined,
      variables: TVariables
    ) => TData;
    rollback?: (
      oldData: TData | undefined,
      error: ApiError,
      variables: TVariables
    ) => TData | undefined;
    showToast?: boolean;
    successMessage?: string;
    errorMessage?: string;
  }
) {
  const queryClient = useQueryClient();

  const {
    queryKey,
    optimisticUpdate,
    rollback,
    showToast = true,
    successMessage,
    errorMessage,
  } = config;

  return useMutation({
    mutationFn,
    onMutate: async (variables: TVariables) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<TData>(queryKey);

      // Optimistically update to the new value
      queryClient.setQueryData<TData>(queryKey, (old) =>
        optimisticUpdate(old, variables)
      );

      return { previousData, variables };
    },
    onError: (error: ApiError, variables: TVariables, context: any) => {
      // Use custom rollback if provided
      if (rollback && context?.previousData !== undefined) {
        const rolledBackData = rollback(context.previousData, error, variables);

        if (rolledBackData !== undefined) {
          queryClient.setQueryData(queryKey, rolledBackData);
        } else {
          queryClient.setQueryData(queryKey, context.previousData);
        }
      } else if (context?.previousData !== undefined) {
        // Default rollback
        queryClient.setQueryData(queryKey, context.previousData);
      }

      if (showToast) {
        toast.error(errorMessage || error.message);
      }
    },
    onSuccess: (data: TData, variables: TVariables) => {
      if (showToast) {
        toast.success(successMessage || 'Batch operation successful');
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });
}

/**
 * Hook for temporary optimistic updates (for optimistic UI patterns)
 */
export function useTemporaryOptimisticUpdate<TData>(
  queryKey: QueryKey,
  updateFn: (data: TData) => TData,
  timeout: number = 5000
) {
  const queryClient = useQueryClient();

  const update = () => {
    const previousData = queryClient.getQueryData<TData>(queryKey);

    if (!previousData) return;

    // Optimistically update
    queryClient.setQueryData<TData>(queryKey, updateFn);

    // Revert after timeout
    setTimeout(() => {
      queryClient.setQueryData(queryKey, previousData);
    }, timeout);
  };

  return { update };
}
