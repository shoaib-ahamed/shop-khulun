import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    tenant_id: string;
    created_at: string;
}

// Query keys
const notificationKeys = {
    all: ['notifications'] as const,
    lists: () => [...notificationKeys.all, 'list'] as const,
    list: (unreadOnly?: boolean) =>
        [...notificationKeys.lists(), { unreadOnly }] as const,
};

// API functions
async function fetchNotifications(unreadOnly?: boolean): Promise<Notification[]> {
    const params = new URLSearchParams();
    if (unreadOnly) params.append('unread', 'true');

    return api.get<Notification[]>(`/notifications?${params.toString()}`);
}

async function markNotificationRead(notificationId: string): Promise<Notification> {
    return api.post<Notification>('/notifications', { notification_id: notificationId });
}

// Hooks
export function useNotifications(unreadOnly?: boolean) {
    return useQuery({
        queryKey: notificationKeys.list(unreadOnly),
        queryFn: () => fetchNotifications(unreadOnly),
        staleTime: 1 * 60 * 1000, // 1 minute
        refetchInterval: 30 * 1000, // Refetch every 30 seconds
    });
}

export function useMarkNotificationRead() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: markNotificationRead,
        onSuccess: () => {
            // Invalidate all notification queries
            queryClient.invalidateQueries({ queryKey: notificationKeys.all });
        },
    });
}
