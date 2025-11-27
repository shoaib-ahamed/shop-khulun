-- =====================================================
-- MIGRATION: API Compatibility and Database Alignment
-- Version: 1.0.1
-- Date: 2025-11-27
-- Description: Fix mismatches between API, types, and database schema
-- =====================================================

-- =====================================================
-- UPDATE ENUMS TO MATCH TYPES
-- =====================================================

-- Update subscription_plan enum to match TypeScript types
ALTER TYPE subscription_plan RENAME TO subscription_plan_old;
CREATE TYPE subscription_plan AS ENUM ('free', 'starter', 'growth', 'scale');
ALTER TABLE tenants ALTER COLUMN plan TYPE subscription_plan USING plan::text::subscription_plan;
DROP TYPE subscription_plan_old;

-- Update order_status enum to match TypeScript types
ALTER TYPE order_status RENAME TO order_status_old;
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'processing', 'ready', 'out_for_delivery', 'completed', 'cancelled', 'refunded');
ALTER TABLE orders ALTER COLUMN status TYPE order_status USING status::text::order_status;
DROP TYPE order_status_old;

-- Update payment_method enum to match TypeScript types
ALTER TYPE payment_method RENAME TO payment_method_old;
CREATE TYPE payment_method AS ENUM ('cash', 'bkash', 'nagad', 'rocket', 'card', 'bank_transfer');
ALTER TABLE orders ALTER COLUMN payment_method TYPE payment_method USING payment_method::text::payment_method;
DROP TYPE payment_method_old;

-- =====================================================
-- ADD MISSING FIELDS TO TENANTS TABLE
-- =====================================================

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
ADD COLUMN IF NOT EXISTS name TEXT; -- Add name field for compatibility

-- Copy name_en to name for backwards compatibility
UPDATE tenants SET name = name_en WHERE name IS NULL;

-- =====================================================
-- ADD MISSING FIELDS TO PRODUCTS TABLE
-- =====================================================

ALTER TABLE products
ADD COLUMN IF NOT EXISTS location_id UUID,
ADD COLUMN IF NOT EXISTS tags TEXT[],
ADD COLUMN IF NOT EXISTS compare_at_price DECIMAL(12,2),
ADD COLUMN IF NOT EXISTS images JSONB,
ADD COLUMN IF NOT EXISTS slug TEXT,
ADD COLUMN IF NOT EXISTS thumbnail_url TEXT, -- Mirror of image_url for API compatibility
ADD COLUMN IF NOT EXISTS cost DECIMAL(12,2); -- Mirror of cost_price for API compatibility

-- Mirror image_url to thumbnail_url
UPDATE products SET thumbnail_url = image_url WHERE thumbnail_url IS NULL;
-- Mirror cost_price to cost
UPDATE products SET cost = cost_price WHERE cost IS NULL;

-- =====================================================
-- ADD MISSING FIELDS TO CUSTOMERS TABLE
-- =====================================================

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

-- Create customer_tier enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE customer_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- ENHANCE ORDERS TABLE
-- =====================================================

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

-- Create fulfillment_type enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE fulfillment_type_enum AS ENUM ('instant', 'pickup', 'delivery');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- ENHANCE ORDER_ITEMS TABLE
-- =====================================================

ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS product_name TEXT,
ADD COLUMN IF NOT EXISTS product_sku TEXT,
ADD COLUMN IF NOT EXISTS tax_amount DECIMAL(12,2) DEFAULT 0;

-- =====================================================
-- ENHANCE INVENTORY_MOVEMENTS TABLE
-- =====================================================

ALTER TABLE inventory_movements
ADD COLUMN IF NOT EXISTS type inventory_movement_type,
ADD COLUMN IF NOT EXISTS before_quantity INTEGER,
ADD COLUMN IF NOT EXISTS after_quantity INTEGER,
ADD COLUMN IF NOT EXISTS reason TEXT,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES user_profiles(id);

-- Create inventory_movement_type enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE inventory_movement_type AS ENUM ('purchase', 'sale', 'return', 'adjustment', 'damage', 'theft', 'transfer', 'expired');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Map old movement_type to new type field
UPDATE inventory_movements
SET type = CASE
    WHEN movement_type = 'in' THEN 'purchase'
    WHEN movement_type = 'out' THEN 'sale'
    WHEN movement_type = 'adjustment' THEN 'adjustment'
    WHEN movement_type = 'sale' THEN 'sale'
    WHEN movement_type = 'return' THEN 'return'
    ELSE 'adjustment'
END;

-- Create notification_type enum and notifications table
DO $$ BEGIN
    CREATE TYPE notification_type AS ENUM ('order_new', 'order_status', 'low_stock', 'payment_received', 'daily_summary', 'promotion');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- CREATE NOTIFICATIONS TABLE
-- =====================================================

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

-- Create indexes for notifications
CREATE INDEX IF NOT EXISTS idx_notifications_tenant_id ON notifications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Enable RLS for notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for notifications
CREATE POLICY "Tenant users can view notifications" ON notifications
  FOR SELECT USING (
    tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid())
  );

CREATE POLICY "Tenant users can insert notifications" ON notifications
  FOR INSERT WITH CHECK (
    tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid())
  );

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

-- =====================================================
-- CREATE POS_SESSIONS TABLE
-- =====================================================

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

-- Create indexes for pos_sessions
CREATE INDEX IF NOT EXISTS idx_pos_sessions_tenant_id ON pos_sessions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_pos_sessions_user_id ON pos_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_pos_sessions_opened_at ON pos_sessions(opened_at);

-- Enable RLS for pos_sessions
ALTER TABLE pos_sessions ENABLE ROW LEVEL SECURITY;

-- RLS policies for pos_sessions
CREATE POLICY "Tenant users can view pos_sessions" ON pos_sessions
  FOR SELECT USING (
    tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid())
  );

CREATE POLICY "Users can create pos_sessions" ON pos_sessions
  FOR INSERT WITH CHECK (
    tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid())
  );

-- =====================================================
-- ADD MISSING DATABASE FUNCTIONS
-- =====================================================

-- Function to decrement product quantity (for POS)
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

  -- Insert inventory movement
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
  -- Simplified analytics - can be expanded later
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
  -- This would typically update cached stats
  -- For now, just return success
  SELECT json_build_object(
    'success', true,
    'updated_at', NOW()
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- CREATE INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_products_thumbnail_url ON products(thumbnail_url);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_customers_tier ON customers(tier);
CREATE INDEX IF NOT EXISTS idx_customers_last_order_at ON customers(last_order_at);
CREATE INDEX IF NOT EXISTS idx_orders_pos_session_id ON orders(pos_session_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_orders_created_by ON orders(created_by);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_type ON inventory_movements(type);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_before_after ON inventory_movements(before_quantity, after_quantity);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE notifications IS 'User notifications system';
COMMENT ON TABLE pos_sessions IS 'POS terminal sessions for tracking sales';
COMMENT ON FUNCTION decrement_product_quantity(UUID, INTEGER) IS 'Decrease product stock and record inventory movement';
COMMENT ON FUNCTION get_analytics_data(UUID, TIMESTAMPTZ, TIMESTAMPTZ) IS 'Get analytics data for tenant';
COMMENT ON FUNCTION refresh_dashboard_stats(UUID) IS 'Refresh cached dashboard statistics';
