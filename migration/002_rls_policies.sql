-- =====================================================
-- MIGRATION: Row Level Security (RLS) Policies
-- Version: 1.0.0
-- Date: 2025-11-27
-- =====================================================

-- =====================================================
-- HELPER FUNCTIONS
-- =====================================================

-- Function to get current user's tenant_id
CREATE OR REPLACE FUNCTION auth.get_user_tenant_id()
RETURNS UUID AS $$
DECLARE
  tenant_uuid UUID;
BEGIN
  -- Get tenant_id from user metadata
  SELECT COALESCE(
    (auth.jwt() ->> 'tenant_id')::UUID,
    (auth.jwt() -> 'user_metadata' ->> 'tenant_id')::UUID,
    (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::UUID
  ) INTO tenant_uuid;

  RETURN tenant_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user has role
CREATE OR REPLACE FUNCTION auth.user_has_role(required_role user_role)
RETURNS BOOLEAN AS $$
DECLARE
  user_role user_role;
BEGIN
  SELECT COALESCE(
    (auth.jwt() -> 'user_metadata' ->> 'role')::user_role,
    (auth.jwt() -> 'app_metadata' ->> 'role')::user_role,
    'cashier'::user_role
  ) INTO user_role;

  -- Role hierarchy: admin > manager > cashier > viewer
  CASE required_role
    WHEN 'viewer' THEN RETURN user_role IN ('viewer', 'cashier', 'manager', 'admin');
    WHEN 'cashier' THEN RETURN user_role IN ('cashier', 'manager', 'admin');
    WHEN 'manager' THEN RETURN user_role IN ('manager', 'admin');
    WHEN 'admin' THEN RETURN user_role = 'admin';
    ELSE RETURN FALSE;
  END CASE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- ENABLE RLS ON ALL TABLES
-- =====================================================

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- TENANTS POLICIES
-- =====================================================

-- Users can only view their own tenant
CREATE POLICY "Users can view own tenant" ON tenants
  FOR SELECT USING (id = auth.get_user_tenant_id());

-- Only admins can update tenant settings
CREATE POLICY "Admins can update tenant" ON tenants
  FOR UPDATE USING (
    id = auth.get_user_tenant_id() AND
    auth.user_has_role('admin')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON tenants
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- USER PROFILES POLICIES
-- =====================================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (
    id = auth.uid() OR
    (tenant_id = auth.get_user_tenant_id() AND auth.user_has_role('manager'))
  );

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (id = auth.uid());

-- Managers can insert new users in their tenant
CREATE POLICY "Managers can insert users" ON user_profiles
  FOR INSERT WITH CHECK (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

-- Managers can update any user in their tenant
CREATE POLICY "Managers can update tenant users" ON user_profiles
  FOR UPDATE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON user_profiles
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- CATEGORIES POLICIES
-- =====================================================

-- All authenticated users in tenant can view categories
CREATE POLICY "Tenant users can view categories" ON categories
  FOR SELECT USING (
    tenant_id = auth.get_user_tenant_id()
  );

-- Managers and admins can manage categories
CREATE POLICY "Managers can insert categories" ON categories
  FOR INSERT WITH CHECK (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

CREATE POLICY "Managers can update categories" ON categories
  FOR UPDATE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

CREATE POLICY "Managers can delete categories" ON categories
  FOR DELETE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON categories
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- PRODUCTS POLICIES
-- =====================================================

-- All authenticated users in tenant can view active products
CREATE POLICY "Tenant users can view products" ON products
  FOR SELECT USING (
    tenant_id = auth.get_user_tenant_id()
  );

-- Cashiers and above can insert products
CREATE POLICY "Cashiers can insert products" ON products
  FOR INSERT WITH CHECK (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('cashier')
  );

-- Cashiers and above can update products
CREATE POLICY "Cashiers can update products" ON products
  FOR UPDATE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('cashier')
  );

-- Only managers can delete products
CREATE POLICY "Managers can delete products" ON products
  FOR DELETE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON products
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- CUSTOMERS POLICIES
-- =====================================================

-- All authenticated users in tenant can view customers
CREATE POLICY "Tenant users can view customers" ON customers
  FOR SELECT USING (
    tenant_id = auth.get_user_tenant_id()
  );

-- Cashiers and above can manage customers
CREATE POLICY "Cashiers can insert customers" ON customers
  FOR INSERT WITH CHECK (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('cashier')
  );

CREATE POLICY "Cashiers can update customers" ON customers
  FOR UPDATE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('cashier')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON customers
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- ORDERS POLICIES
-- =====================================================

-- Users can view orders in their tenant
CREATE POLICY "Tenant users can view orders" ON orders
  FOR SELECT USING (
    tenant_id = auth.get_user_tenant_id()
  );

-- Cashiers and above can create orders
CREATE POLICY "Cashiers can insert orders" ON orders
  FOR INSERT WITH CHECK (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('cashier')
  );

-- Cashiers can update orders they created, managers can update any
CREATE POLICY "Users can update own orders" ON orders
  FOR UPDATE USING (
    tenant_id = auth.get_user_tenant_id() AND (
      user_id = auth.uid() OR
      auth.user_has_role('manager')
    )
  );

-- Managers can delete orders
CREATE POLICY "Managers can delete orders" ON orders
  FOR DELETE USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON orders
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- ORDER ITEMS POLICIES
-- =====================================================

-- Users can view order items for orders in their tenant
CREATE POLICY "Tenant users can view order items" ON order_items
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM orders WHERE tenant_id = auth.get_user_tenant_id()
    )
  );

-- Cashiers can insert order items
CREATE POLICY "Cashiers can insert order items" ON order_items
  FOR INSERT WITH CHECK (
    order_id IN (
      SELECT id FROM orders
      WHERE tenant_id = auth.get_user_tenant_id()
        AND user_id = auth.uid()
    )
  );

-- Cashiers can update order items
CREATE POLICY "Cashiers can update order items" ON order_items
  FOR UPDATE USING (
    order_id IN (
      SELECT id FROM orders
      WHERE tenant_id = auth.get_user_tenant_id()
        AND user_id = auth.uid()
    )
  );

-- Managers can delete order items
CREATE POLICY "Managers can delete order items" ON order_items
  FOR DELETE USING (
    order_id IN (
      SELECT id FROM orders
      WHERE tenant_id = auth.get_user_tenant_id()
    )
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON order_items
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- INVENTORY MOVEMENTS POLICIES
-- =====================================================

-- Users can view inventory movements in their tenant
CREATE POLICY "Tenant users can view inventory movements" ON inventory_movements
  FOR SELECT USING (
    tenant_id = auth.get_user_tenant_id()
  );

-- Cashiers can create inventory movements
CREATE POLICY "Cashiers can insert inventory movements" ON inventory_movements
  FOR INSERT WITH CHECK (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('cashier')
  );

-- Service role can do everything
CREATE POLICY "Service role full access" ON inventory_movements
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- AUDIT LOGS POLICIES
-- =====================================================

-- Only managers and admins can view audit logs
CREATE POLICY "Managers can view audit logs" ON audit_logs
  FOR SELECT USING (
    tenant_id = auth.get_user_tenant_id() AND
    auth.user_has_role('manager')
  );

-- System can insert audit logs
CREATE POLICY "System can insert audit logs" ON audit_logs
  FOR INSERT WITH CHECK (true);

-- Service role can do everything
CREATE POLICY "Service role full access" ON audit_logs
  FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- SECURITY ADDENDUM POLICIES
-- =====================================================

-- Prevent users from accessing other tenants' data
CREATE POLICY "Deny cross-tenant access" ON categories
  FOR ALL USING (tenant_id = auth.get_user_tenant_id());

CREATE POLICY "Deny cross-tenant access" ON products
  FOR ALL USING (tenant_id = auth.get_user_tenant_id());

CREATE POLICY "Deny cross-tenant access" ON customers
  FOR ALL USING (tenant_id = auth.get_user_tenant_id());

CREATE POLICY "Deny cross-tenant access" ON orders
  FOR ALL USING (tenant_id = auth.get_user_tenant_id());

CREATE POLICY "Deny cross-tenant access" ON inventory_movements
  FOR ALL USING (tenant_id = auth.get_user_tenant_id());
