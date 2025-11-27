# Database Design & RLS Guide for **Shop‑Khulun**

## 1️⃣ Core Tables (PostgreSQL)

| Table | Primary Key | Important Columns | Description |
|-------|--------------|-------------------|-------------|
| **tenants** | `id` (uuid) | `name`, `created_at`, `owner_user_id` | One row per SME shop. All other tables are scoped to a tenant via `tenant_id`. |
| **users** | `id` (uuid) | `email`, `role`, `tenant_id`, `created_at` | Auth users. `role` can be `owner`, `admin`, `staff`. |
| **products** | `id` (uuid) | `tenant_id`, `name`, `sku`, `price_cents`, `stock_qty`, `created_at` | Product catalog, always filtered by tenant. |
| **customers** | `id` (uuid) | `tenant_id`, `name`, `email`, `phone`, `created_at` | Customer contacts. |
| **orders** | `id` (uuid) | `tenant_id`, `customer_id`, `status`, `total_cents`, `created_at` | Order header. |
| **order_items** | `id` (uuid) | `order_id`, `product_id`, `quantity`, `price_cents` | Line items for an order. |
| **sessions** (Supabase auth) | `id` (uuid) | `user_id`, `expires_at` | Managed by Supabase Auth. |

### Relationships (FKs)
- `users.tenant_id → tenants.id`
- `products.tenant_id → tenants.id`
- `customers.tenant_id → tenants.id`
- `orders.tenant_id → tenants.id`
- `orders.customer_id → customers.id`
- `order_items.order_id → orders.id`
- `order_items.product_id → products.id`

## 2️⃣ Row‑Level Security (RLS) Strategy

### 2.1 Enable RLS on every tenant‑scoped table
```sql
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
```

### 2.2 Policy Templates (replace `<TABLE>` with the actual name)
```sql
-- 1️⃣ Owner can see everything in its tenant
CREATE POLICY "owner_all"
  ON <TABLE>
  USING (auth.uid() = (SELECT owner_user_id FROM tenants WHERE id = tenant_id));

-- 2️⃣ Staff members can only access rows belonging to their tenant
CREATE POLICY "tenant_access"
  ON <TABLE>
  USING (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));

-- 3️⃣ Insert – enforce tenant_id matches the caller's tenant
CREATE POLICY "tenant_insert"
  ON <TABLE>
  WITH CHECK (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
```
Apply the three policies to each table (replace `<TABLE>` accordingly).

### 2.3 Example for `products`
```sql
CREATE POLICY "product_owner_all" ON products USING (auth.uid() = (SELECT owner_user_id FROM tenants WHERE id = tenant_id));
CREATE POLICY "product_tenant_access" ON products USING (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
CREATE POLICY "product_insert" ON products WITH CHECK (tenant_id = (SELECT tenant_id FROM users WHERE id = auth.uid()));
```

## 3️⃣ How to Verify RLS Works Correctly
1. **Authenticate** as two different users (owner & staff) of the same tenant and as a user of a different tenant.
2. **Run queries** from the Supabase client or `psql` using the JWT (`auth.uid()`).
   - Owner should receive *all* rows for its tenant.
   - Staff should receive only rows where `tenant_id` matches their own tenant.
   - Any attempt to read a row from another tenant must return `null`/error.
3. **Test inserts** – try inserting a product with a mismatched `tenant_id`. The request must be rejected (403).
4. **Automated test** (example in TypeScript):
```ts
const owner = await supabase.auth.signIn({ email: 'owner@example.com', password: '…' });
const staff = await supabase.auth.signIn({ email: 'staff@example.com', password: '…' });
// Owner fetch
const { data: ownerProducts } = await supabase.from('products').select('*');
// Staff fetch – should never see other‑tenant data
const { data: staffProducts } = await supabase.from('products').select('*');
// Insert with wrong tenant_id – expect error
const { error } = await supabase.from('products').insert({ name: 'Bad', tenant_id: 'other-uuid', price_cents: 1000 });
```
5. **Supabase Dashboard → Policies tab** – ensure each table lists the three policies and that the *Enabled* toggle is on.
6. **Log inspection** – enable `log_statement = 'all'` in the Postgres config (Supabase Settings → Database → Advanced). Look for `policy` in the logs to confirm the planner applied the correct policy.

## 4️⃣ Common Pitfalls & Fixes
- **Missing `tenant_id` column** – All `WITH CHECK` clauses rely on it. Add a migration if it’s absent.
- **Owner policy uses wrong column** – Ensure the owner policy references the column that stores the tenant’s owner (`owner_user_id`).
- **Supabase Auth UID vs. custom JWT claim** – `auth.uid()` returns the user’s UUID from the JWT. If you use custom claims, reference them via `auth.jwt()->>'custom_claim'`.
- **Policy order** – PostgreSQL evaluates all matching policies; avoid a permissive `TRUE` policy that bypasses security.

## 5️⃣ Quick Checklist for You
- [ ] Verify each tenant‑scoped table has a `tenant_id` (uuid) column.
- [ ] Run the `ALTER TABLE … ENABLE ROW LEVEL SECURITY` statements.
- [ ] Add the three policies (`owner_all`, `tenant_access`, `tenant_insert`) for every table.
- [ ] Test with at least two users (owner + staff) from the same tenant and a user from a different tenant.
- [ ] Add an automated integration test to CI that asserts RLS enforcement.
- [ ] Review the Supabase Dashboard → Policies UI to confirm they are active.

---
*Keep this file version‑controlled so future schema changes stay documented.*
