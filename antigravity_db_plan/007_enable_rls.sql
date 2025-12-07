-- 007_enable_rls.sql
-- Migration to enable Row Level Security (RLS) and add missing tenant_id columns

-- 1. Add missing tenant_id columns where needed
ALTER TABLE IF EXISTS order_items ADD COLUMN IF NOT EXISTS tenant_id uuid NOT NULL;
-- Add foreign key reference (optional, uncomment if you want FK enforcement)
-- ALTER TABLE order_items ADD CONSTRAINT order_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);

-- 2. Enable RLS on tenant‑scoped tables
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY['tenants','users','products','customers','orders','order_items'];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
    END LOOP;
END $$;

-- 3. Create RLS policies for each table
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY['tenants','users','products','customers','orders','order_items'];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        -- Owner policy (full access for tenant owner)
        EXECUTE format($f$
            CREATE POLICY IF NOT EXISTS %I_owner_all ON %I
            USING (auth.uid() = (SELECT owner_user_id FROM tenants WHERE id = tenant_id));
        $f$, tbl, tbl);
        -- Tenant access policy (read/write for staff of same tenant)
        EXECUTE format($f$
            CREATE POLICY IF NOT EXISTS %I_tenant_access ON %I
            USING (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()))
            WITH CHECK (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
        $f$, tbl, tbl);
        -- Insert policy to enforce tenant_id on insert
        EXECUTE format($f$
            CREATE POLICY IF NOT EXISTS %I_tenant_insert ON %I
            FOR INSERT
            WITH CHECK (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
        $f$, tbl, tbl);
    END LOOP;
END $$;

-- 4. Add indexes on tenant_id for performance
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY['tenants','users','products','customers','orders','order_items'];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        EXECUTE format('CREATE INDEX IF NOT EXISTS %I_tenant_id_idx ON %I (tenant_id);', tbl, tbl);
    END LOOP;
END $$;

-- End of migration
