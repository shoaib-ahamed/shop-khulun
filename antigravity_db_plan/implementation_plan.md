# Implementation Plan – Antigravity DB Plan

## Goal
Create a secure, performant multi‑tenant database layer for **Shop‑Khulun** with proper Row‑Level Security (RLS), schema alignment, and tooling to support rapid development.

---

## Proposed Changes

### 1️⃣ Database Schema & RLS
- Verify `images` column exists on `products`.
- Add missing `tenant_id` columns (e.g., `order_items`).
- Enable RLS on all tenant‑scoped tables and add three policies per table (`owner_all`, `tenant_access`, `tenant_insert`).
- Create indexes on `tenant_id` for performance.
- Add `updated_at` trigger for auditability.

### 2️⃣ API Alignment
- Ensure all API endpoints use the exact column names (`images` JSONB, `stock_quantity`, etc.).
- Add Zod validation schemas under `lib/schemas/`.
- Centralise error handling with `createApiError`.

### 3️⃣ Front‑end Payload Adjustments
- Update forms (e.g., `ProductForm`) to send `images: [url]` and correct field names.
- Adjust UI components to read from `product.images?.[0]`.

### 4️⃣ Auth & Authorization
- Extend Supabase middleware to expose `user.role` and `tenantId`.
- Enforce role‑based checks in API routes.

### 5️⃣ Offline Sync (PowerSync)
- Implement `offline_sync_queue` processing.
- Deploy an Edge Function for conflict resolution (last‑write‑wins).

### 6️⃣ Testing & CI
- Add unit, integration, and Playwright E2E tests.
- CI pipeline (`.github/workflows/ci.yml`) with coverage > 90 %.

### 7️⃣ Monitoring
- Enable `log_statement = 'all'` for RLS debugging.
- Pipe logs to Sentry via an Edge Function.
- Grafana dashboard for latency & error rates.

---

## Verification Plan
1. **Automated Tests** – CI must pass.
2. **RLS Smoke Test** – Cross‑tenant read/write attempts return 403.
3. **Manual QA** – End‑to‑end flow: onboarding → product creation → POS sale → analytics.
4. **Performance** – 100 concurrent product creates < 200 ms.
5. **Monitoring** – Forced error appears in Sentry.

---

## Deliverables
- `antigravity_db_plan/implementation_plan.md` (this file)
- `antigravity_db_plan/task.md` – checklist of actionable items.
- `antigravity_db_plan/walkthrough.md` – summary of work completed.
