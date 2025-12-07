# Task Checklist – Antigravity DB Plan

## High‑Priority (Week 1)
- [ ] Verify `images` column exists on `products` table.
- [ ] Add missing `tenant_id` columns (e.g., `order_items`).
- [ ] Enable RLS on all tenant‑scoped tables.
- [ ] Create RLS policies (`owner_all`, `tenant_access`, `tenant_insert`) for each table.
- [ ] Add indexes on `tenant_id` for performance.
- [ ] Write migration script `007_enable_rls.sql`.

## Medium‑Priority (Week 2‑3)
- [ ] Align API payloads with DB schema (images array, field names).
- [ ] Add Zod validation schemas under `lib/schemas/`.
- [ ] Update frontend forms (`ProductForm`, etc.) to send correct payloads.
- [ ] Extend Supabase middleware to expose `user.role` and `tenantId`.
- [ ] Implement role‑based checks in API routes.

## Low‑Priority (Week 4‑5)
- [ ] Implement PowerSync offline‑sync queue and conflict‑resolution Edge Function.
- [ ] Add `updated_at` trigger for auditability.
- [ ] Set up CI pipeline with coverage > 90 %.
- [ ] Enable `log_statement = 'all'` and pipe logs to Sentry.
- [ ] Create Grafana dashboard for monitoring.

## Verification (Ongoing)
- [ ] Automated tests for RLS policies.
- [ ] Manual smoke‑test cross‑tenant access.
- [ ] Performance benchmark for concurrent inserts.
- [ ] Monitoring validation (forced error appears in Sentry).

---

*This checklist is ordered by impact and risk. Items marked High‑Priority should be tackled first.*
