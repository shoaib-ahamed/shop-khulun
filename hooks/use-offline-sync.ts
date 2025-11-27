'use client';

// =====================================================
// OFFLINE SYNC HOOKS
// Hooks for offline-first functionality with PowerSync
// =====================================================

import { useState, useEffect, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { InngestClient } from '@/lib/inngest/functions';
import { toast } from 'sonner';

interface OfflineOrder {
  id: string;
  tenantId: string;
  items: any[];
  total: number;
  paymentMethod: string;
  customer?: any;
  createdAt: number;
  synced: boolean;
}

// Local storage key
const OFFLINE_ORDERS_KEY = 'shop-khulun-offline-orders';
const OFFLINE_QUEUE_KEY = 'shop-khulun-offline-queue';

export function useOfflineSync(tenantId: string) {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [offlineOrders, setOfflineOrders] = useState<OfflineOrder[]>([]);
  const [pendingCount, setPendingCount] = useState(0);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online - syncing data...');
      syncOfflineData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('You are offline - data will sync when connection is restored');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    setIsOnline(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load offline data from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(OFFLINE_ORDERS_KEY);
      if (stored) {
        const orders = JSON.parse(stored) as OfflineOrder[];
        setOfflineOrders(orders);
        setPendingCount(orders.filter(o => !o.synced).length);
      }
    } catch (error) {
      console.error('Failed to load offline orders:', error);
    }
  }, []);

  // Save offline orders to localStorage
  const saveOfflineOrders = useCallback((orders: OfflineOrder[]) => {
    try {
      localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify(orders));
      setOfflineOrders(orders);
      setPendingCount(orders.filter(o => !o.synced).length);
    } catch (error) {
      console.error('Failed to save offline orders:', error);
    }
  }, []);

  // Add order to offline queue
  const addOfflineOrder = useCallback((order: Omit<OfflineOrder, 'id' | 'synced' | 'createdAt'>) => {
    const newOrder: OfflineOrder = {
      ...order,
      id: `offline-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      synced: false,
    };

    const updated = [...offlineOrders, newOrder];
    saveOfflineOrders(updated);

    // If online, sync immediately
    if (isOnline) {
      syncOfflineData();
    }

    return newOrder;
  }, [offlineOrders, saveOfflineOrders, isOnline]);

  // Sync offline data
  const syncOfflineData = useCallback(async () => {
    if (!isOnline || isSyncing) return;

    setIsSyncing(true);

    try {
      const unsynced = offlineOrders.filter(o => !o.synced);

      if (unsynced.length === 0) {
        setIsSyncing(false);
        return;
      }

      // Process orders in batches
      const batchSize = 10;
      let synced = 0;
      let failed = 0;

      for (let i = 0; i < unsynced.length; i += batchSize) {
        const batch = unsynced.slice(i, i + batchSize);

        try {
          const response = await fetch(`/api/${tenantId}/orders/sync`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              orders: batch.map(({ id, ...order }) => ({ ...order, offline_id: id })),
            }),
          });

          if (!response.ok) {
            throw new Error('Sync failed');
          }

          const result = await response.json();
          synced += result.synced_count || 0;
          failed += result.failed_count || 0;

          // Mark as synced
          const updatedOrders = offlineOrders.map(order => {
            const syncedOrder = batch.find(b => b.id === order.id);
            if (syncedOrder) {
              return { ...order, synced: true };
            }
            return order;
          });

          saveOfflineOrders(updatedOrders);
        } catch (error) {
          console.error('Batch sync failed:', error);
          failed += batch.length;
        }
      }

      if (synced > 0) {
        toast.success(`Synced ${synced} offline orders`);
      }

      if (failed > 0) {
        toast.error(`Failed to sync ${failed} orders`);
      }

      // Trigger Inngest for additional processing
      InngestClient.syncOfflineOrders({
        tenantId,
        userId: '', // TODO: Get from auth
        orders: offlineOrders.filter(o => !o.synced),
      });

    } catch (error) {
      console.error('Sync failed:', error);
      toast.error('Failed to sync offline data');
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, offlineOrders, tenantId, saveOfflineOrders]);

  // Clear synced orders (cleanup)
  const clearSyncedOrders = useCallback(() => {
    const unsynced = offlineOrders.filter(o => !o.synced);
    saveOfflineOrders(unsynced);
    toast.success('Cleaned up synced orders');
  }, [offlineOrders, saveOfflineOrders]);

  // Force sync now
  const syncNow = useCallback(() => {
    if (isOnline) {
      syncOfflineData();
    } else {
      toast.warning('Cannot sync while offline');
    }
  }, [isOnline, syncOfflineData]);

  return {
    isOnline,
    isSyncing,
    offlineOrders,
    pendingCount,
    addOfflineOrder,
    syncOfflineData,
    syncNow,
    clearSyncedOrders,
  };
}

// Hook for offline queue management
export function useOfflineQueue() {
  const [queue, setQueue] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (stored) {
        setQueue(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load offline queue:', error);
    }
  }, []);

  const addToQueue = useCallback((item: any) => {
    const updated = [...queue, { ...item, queuedAt: Date.now() }];
    setQueue(updated);
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updated));
  }, [queue]);

  const removeFromQueue = useCallback((id: string) => {
    const updated = queue.filter(item => item.id !== id);
    setQueue(updated);
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updated));
  }, [queue]);

  const processQueue = useCallback(async () => {
    for (const item of queue) {
      try {
        // Process item based on type
        switch (item.type) {
          case 'order':
            // Process order
            break;
          case 'product_update':
            // Process product update
            break;
          case 'customer_update':
            // Process customer update
            break;
        }

        removeFromQueue(item.id);
      } catch (error) {
        console.error('Failed to process queue item:', error);
      }
    }
  }, [queue, removeFromQueue]);

  return {
    queue,
    addToQueue,
    removeFromQueue,
    processQueue,
  };
}
