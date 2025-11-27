'use client';

import { PowerSync } from '@powersync/core';
import { createPowerSyncDatabase } from '@powersync/web';

export const powerSync = new PowerSync({
  database: createPowerSyncDatabase({
    schema: `
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        category TEXT,
        low_stock_threshold INTEGER,
        sku TEXT,
        image TEXT,
        status TEXT,
        created_at TEXT,
        updated_at TEXT,
        sync_status TEXT DEFAULT 'synced'
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        customer_id TEXT,
        total REAL NOT NULL,
        payment_method TEXT,
        status TEXT,
        notes TEXT,
        created_at TEXT,
        updated_at TEXT,
        sync_status TEXT DEFAULT 'synced'
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        sync_status TEXT DEFAULT 'synced'
      );

      CREATE TABLE IF NOT EXISTS offline_queue (
        id TEXT PRIMARY KEY,
        action TEXT NOT NULL,
        table_name TEXT NOT NULL,
        record_id TEXT,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL,
        sync_status TEXT DEFAULT 'pending'
      );
    `,
  }),
});

export function usePowerSync() {
  return powerSync;
}

export async function addToOfflineQueue(
  action: 'create' | 'update' | 'delete',
  tableName: string,
  data: any,
  recordId?: string
) {
  const queueItem = {
    id: crypto.randomUUID(),
    action,
    table_name: tableName,
    record_id: recordId || data.id,
    data: JSON.stringify(data),
    created_at: new Date().toISOString(),
    sync_status: 'pending',
  };

  await powerSync.database.insert('offline_queue', queueItem);

  return queueItem;
}

export async function processOfflineQueue() {
  const queueItems = await powerSync.database
    .select('*')
    .from('offline_queue')
    .where('sync_status', '=', 'pending')
    .execute();

  const results = [];

  for (const item of queueItems.results) {
    try {
      const data = JSON.parse(item.data);

      switch (item.action) {
        case 'create':
          // Send to API
          await fetch('/api/orders', {
            method: 'POST',
            body: JSON.stringify(data),
          });
          break;

        case 'update':
          // Send to API
          await fetch(`/api/orders/${item.record_id}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
          });
          break;

        case 'delete':
          // Send to API
          await fetch(`/api/orders/${item.record_id}`, {
            method: 'DELETE',
          });
          break;
      }

      // Mark as synced
      await powerSync.database
        .update('offline_queue')
        .set('sync_status', 'synced')
        .where('id', '=', item.id)
        .execute();

      results.push({ id: item.id, success: true });
    } catch (error) {
      console.error('Failed to process queue item:', error);
      results.push({ id: item.id, success: false, error: error.message });
    }
  }

  return results;
}
