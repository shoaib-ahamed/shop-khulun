import { Schema, Table, column } from '@powersync/web';

export const AppSchema = new Schema({
    products: new Table({
        tenant_id: column.text,
        location_id: column.text,
        sku: column.text,
        barcode: column.text,
        name_en: column.text,
        name_bn: column.text,
        category_id: column.text,
        price: column.real,
        cost: column.real,
        track_inventory: column.integer,
        stock_quantity: column.integer,
        low_stock_threshold: column.integer,
        is_active: column.integer,
        thumbnail_url: column.text,
        images: column.text,
        tags: column.text,
        created_at: column.integer,
        updated_at: column.integer
    }, {
        indexes: {
            by_sku: ['tenant_id', 'sku'],
            by_barcode: ['barcode'],
            by_category: ['tenant_id', 'category_id']
        }
    }),
    categories: new Table({
        tenant_id: column.text,
        parent_id: column.text,
        name_en: column.text,
        name_bn: column.text,
        icon: column.text,
        color: column.text,
        image_url: column.text,
        display_order: column.integer,
        is_active: column.integer,
        created_at: column.integer
    }, {
        indexes: {
            by_parent: ['tenant_id', 'parent_id']
        }
    }),
    customers: new Table({
        tenant_id: column.text,
        phone: column.text,
        email: column.text,
        name: column.text,
        avatar_url: column.text,
        city: column.text,
        loyalty_points: column.integer,
        tier: column.text,
        total_spent: column.real,
        total_orders: column.integer,
        preferred_language: column.text,
        tags: column.text,
        created_at: column.integer,
        last_order_at: column.integer
    }, {
        indexes: {
            by_phone: ['tenant_id', 'phone'],
            by_name: ['tenant_id', 'name']
        }
    }),
    inventory_movements: new Table({
        tenant_id: column.text,
        product_id: column.text,
        type: column.text,
        quantity: column.integer,
        reference_type: column.text,
        reference_id: column.text,
        before_quantity: column.integer,
        after_quantity: column.integer,
        reason: column.text,
        created_at: column.integer
    }),
    // Local-only tables
    offline_orders: new Table({
        tenant_id: column.text,
        order_data: column.text,
        created_at: column.integer,
        sync_status: column.text,
        sync_attempts: column.integer,
        last_error: column.text,
        retry_after: column.integer
    }, { localOnly: true }),
    offline_order_items: new Table({
        order_id: column.text,
        product_id: column.text,
        product_name: column.text,
        product_sku: column.text,
        quantity: column.integer,
        unit_price: column.real,
        discount_amount: column.real,
        total: column.real,
        notes: column.text,
        created_at: column.integer
    }, { localOnly: true }),
    inventory_cache: new Table({
        product_id: column.text,
        tenant_id: column.text,
        stock_quantity: column.integer,
        last_synced: column.integer
    }, { localOnly: true }),
    user_preferences: new Table({
        tenant_id: column.text,
        user_id: column.text,
        key: column.text,
        value: column.text,
        created_at: column.integer,
        updated_at: column.integer
    }, { localOnly: true }),
    sync_conflicts: new Table({
        tenant_id: column.text,
        table_name: column.text,
        record_id: column.text,
        local_data: column.text,
        server_data: column.text,
        conflict_type: column.text,
        resolution: column.text,
        created_at: column.integer,
        resolved_at: column.integer
    }, { localOnly: true }),
    app_settings: new Table({
        tenant_id: column.text,
        key: column.text,
        value: column.text,
        updated_at: column.integer
    }, { localOnly: true })
});

export const POWERSYNC_URL = process.env.NEXT_PUBLIC_POWERSYNC_URL!;