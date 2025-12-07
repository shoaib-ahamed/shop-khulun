// Shared product types used across the client and server

export interface Product {
    id: string;
    name: string;
    price: number;
    quantity: number; // UI alias for stock_quantity
    category: string;
    low_stock_threshold?: number;
    tenant_id: string;
    created_at: string;
    updated_at: string;
    sku?: string;
    image?: string; // UI single URL, stored as JSONB array in DB
    status?: 'active' | 'inactive';
    cost?: number;
    description_en?: string;
}

export interface CreateProductPayload {
    name: string;
    price: number;
    quantity: number;
    category: string;
    low_stock_threshold?: number;
    image?: string;
    status?: 'active' | 'inactive';
    sku?: string;
}
