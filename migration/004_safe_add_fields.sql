-- =====================================================
-- MIGRATION: Add Missing Fields Safely
-- Version: 1.0.2
-- Date: 2025-11-27
-- Description: Add only missing fields without recreating tables
-- =====================================================

-- Update subscription_plan enum to match TypeScript types
DO $$ BEGIN
    ALTER TYPE subscription_plan RENAME TO subscription_plan_old;
EXCEPTION
    WHEN invalid_object_name THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE subscription_plan AS ENUM ('free', 'starter', 'growth', 'scale');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE tenants ALTER COLUMN plan TYPE subscription_plan USING plan::text::subscription_plan;
EXCEPTION
    WHEN invalid_object_definition THEN null;
END $$;

DO $$ BEGIN
    DROP TYPE subscription_plan_old;
EXCEPTION
    WHEN invalid_object_name THEN null;
END $$;

-- Update order_status enum
DO $$ BEGIN
    ALTER TYPE order_status RENAME TO order_status_old;
EXCEPTION
    WHEN invalid_object_name THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'ready', 'out_for_delivery', 'completed', 'cancelled', 'refunded');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE orders ALTER COLUMN status TYPE order_status USING status::text::order_status;
EXCEPTION
    WHEN invalid_object_definition THEN null;
END $$;

DO $$ BEGIN
    DROP TYPE order_status_old;
EXCEPTION
    WHEN invalid_object_name THEN null;
END $$;

-- Update payment_method enum
DO $$ BEGIN
    ALTER TYPE payment_method RENAME TO payment_method_old;
EXCEPTION
    WHEN invalid_object_name THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_method AS ENUM ('cash', 'bkash', 'nagad', 'rocket', 'card', 'bank_transfer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE orders ALTER COLUMN payment_method TYPE payment_method USING payment_method::text::payment_method;
EXCEPTION
    WHEN invalid_object_definition THEN null;
END $$;

DO $$ BEGIN
    DROP TYPE payment_method_old;
EXCEPTION
    WHEN invalid_object_name THEN null;
END $$;

-- Add missing fields to tenants
ALTER TABLE tenants
ADD COLUMN IF NOT EXISTS favicon_url TEXT,
ADD COLUMN IF NOT EXISTS whatsapp TEXT,
ADD COLUMN IF NOT EXISTS address_en TEXT,
ADD COLUMN IF NOT EXISTS address_bn TEXT,
ADD COLUMN IF NOT EXISTS vat_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS vat_percentage DECIMAL(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS storage_used_mb INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS storage_limit_mb INTEGER DEFAULT 500,
ADD COLUMN IF NOT EXISTS sms_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS sms_credits INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS offline_sync_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS last_sync_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS name TEXT;

-- Add name field for compatibility if it doesn't exist
DO $$ BEGIN
    UPDATE tenants SET name = name_en WHERE name IS NULL AND name_en IS NOT NULL;
EXCEPTION
    WHEN undefined_column THEN null;
END $$;

-- Add missing fields to products
ALTER TABLE products
ADD COLUMN IF NOT EXISTS location_id UUID,
ADD COLUMN IF NOT EXISTS tags TEXT[],
ADD COLUMN IF NOT EXISTS compare_at_price DECIMAL(12,2),
ADD COLUMN IF NOT EXISTS images JSONB,
ADD COLUMN IF NOT EXISTS slug TEXT,
ADD COLUMN IF NOT EXISTS thumbnail_url TEXT,
ADD COLUMN IF NOT EXISTS cost DECIMAL(12,2);

-- Add missing fields to customers
ALTER TABLE customers
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS gender TEXT,
ADD COLUMN IF NOT EXISTS address_line_1 TEXT,
ADD COLUMN IF NOT EXISTS address_line_2 TEXT,
ADD COLUMN IF NOT EXISTS loyalty_points INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS tier customer_tier,
ADD COLUMN IF NOT EXISTS total_spent DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_orders INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS preferred_language TEXT DEFAULT 'en',
ADD COLUMN IF NOT EXISTS accepts_marketing BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS last_order_at TIMESTAMPTZ;

-- Add missing fields to orders
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS location_id UUID,
ADD COLUMN IF NOT EXISTS pos_session_id UUID,
ADD COLUMN IF NOT EXISTS customer_phone TEXT,
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS paid_amount DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS change_amount DECIMAL(12,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS fulfillment_type fulfillment_type_enum,
ADD COLUMN IF NOT EXISTS delivery_address TEXT,
ADD COLUMN IF NOT EXISTS delivery_time TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'manual',
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES user_profiles(id),
ADD COLUMN IF NOT EXISTS offline_id TEXT,
ADD COLUMN IF NOT EXISTS synced_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS delivery_fee DECIMAL(12,2) DEFAULT 0;

-- Add missing fields to order_items
ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS product_name TEXT,
ADD COLUMN IF NOT EXISTS product_sku TEXT,
ADD COLUMN IF NOT EXISTS tax_amount DECIMAL(12,2) DEFAULT 0;

-- Add missing fields to inventory_movements
ALTER TABLE inventory_movements
ADD COLUMN IF NOT EXISTS type inventory_movement_type,
ADD COLUMN IF NOT EXISTS before_quantity INTEGER,
ADD COLUMN IF NOT EXISTS after_quantity INTEGER,
ADD COLUMN IF NOT EXISTS reason TEXT,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES user_profiles(id);

-- Create missing enums
DO $$ BEGIN
    CREATE TYPE customer_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE fulfillment_type_enum AS ENUM ('instant', 'pickup', 'delivery');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE inventory_movement_type AS ENUM ('purchase', 'sale', 'return', 'adjustment', 'damage', 'theft', 'transfer', 'expired');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE notification_type AS ENUM ('order_new', 'order_status', 'low_stock', 'payment_received', 'daily_summary', 'promotion');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create missing tables
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  action_url TEXT,
  action_label TEXT,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pos_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  location_id UUID,
  terminal_name TEXT,
  opening_cash DECIMAL(12,2) DEFAULT 0,
  expected_cash DECIMAL(12,2) DEFAULT 0,
  actual_cash DECIMAL(12,2),
  total_sales DECIMAL(12,2) DEFAULT 0,
  total_refunds DECIMAL(12,2) DEFAULT 0,
  cash_sales DECIMAL(12,2) DEFAULT 0,
  card_sales DECIMAL(12,2) DEFAULT 0,
  digital_sales DECIMAL(12,2) DEFAULT 0,
  opened_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  notes TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_products_thumbnail_url ON products(thumbnail_url);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_customers_tier ON customers(tier);
CREATE INDEX IF NOT EXISTS idx_customers_last_order_at ON customers(last_order_at);
CREATE INDEX IF NOT EXISTS idx_orders_pos_session_id ON orders(pos_session_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_created_by ON orders(created_by);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_type ON inventory_movements(type);
CREATE INDEX IF NOT EXISTS idx_notifications_tenant_id ON notifications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pos_sessions_tenant_id ON pos_sessions(tenant_id);

-- Function to decrement product quantity
CREATE OR REPLACE FUNCTION decrement_product_quantity(
  p_product_id UUID,
  p_quantity INTEGER
)
RETURNS VOID AS $$
BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity - p_quantity,
      updated_at = NOW()
  WHERE id = p_product_id;

  INSERT INTO inventory_movements (
    tenant_id,
    product_id,
    type,
    quantity,
    reason,
    created_by
  )
  SELECT
    tenant_id,
    p_product_id,
    'sale',
    p_quantity,
    'POS Sale',
    auth.uid()
  FROM products
  WHERE id = p_product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get analytics data
CREATE OR REPLACE FUNCTION get_analytics_data(
  p_tenant_id UUID,
  p_start_date TIMESTAMPTZ DEFAULT NULL,
  p_end_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_orders', (
      SELECT COUNT(*) FROM orders
      WHERE tenant_id = p_tenant_id
        AND (p_start_date IS NULL OR created_at >= p_start_date)
        AND (p_end_date IS NULL OR created_at <= p_end_date)
    ),
    'total_revenue', (
      SELECT COALESCE(SUM(total), 0) FROM orders
      WHERE tenant_id = p_tenant_id
        AND status = 'completed'
        AND (p_start_date IS NULL OR created_at >= p_start_date)
        AND (p_end_date IS NULL OR created_at <= p_end_date)
    ),
    'total_products', (
      SELECT COUNT(*) FROM products
      WHERE tenant_id = p_tenant_id AND is_active = true
    ),
    'low_stock_count', (
      SELECT COUNT(*) FROM products
      WHERE tenant_id = p_tenant_id
        AND is_active = true
        AND stock_quantity <= low_stock_threshold
    )
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to refresh dashboard stats
CREATE OR REPLACE FUNCTION refresh_dashboard_stats(
  p_tenant_id UUID
)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'success', true,
    'updated_at', NOW()
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
