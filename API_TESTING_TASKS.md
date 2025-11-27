# API Testing Task List

## Phase 1: Discovery & Planning
- [x] Identify all API route files
- [x] Create testing plan
- [ ] Document API endpoints and expected behavior
- [ ] Set up testing environment

## Phase 2: Browser-Based Testing with Network Tab
- [ ] Products Management
  - [ ] Navigate to /admin-products
  - [ ] Monitor network tab for GET /products
  - [ ] Create new product (POST)
  - [ ] Edit product (PUT)
  - [ ] Delete product (DELETE)
- [ ] Dashboard Analytics
  - [ ] Navigate to /dashboard
  - [ ] Monitor GET /dashboard/stats
  - [ ] Check GET /analytics/overview
  - [ ] Check GET /analytics/inventory
- [ ] POS System
  - [ ] Navigate to /pos
  - [ ] Monitor product search API
  - [ ] Test sale creation (POST /pos/sale)
- [ ] Customers
  - [ ] Navigate to customers page
  - [ ] Monitor GET /customers
  - [ ] Create customer (POST)
  - [ ] Edit customer (PUT)
- [ ] Orders
  - [ ] Navigate to orders page
  - [ ] Monitor GET /orders
  - [ ] Check order details (GET /orders/[id])
- [ ] Notifications
  - [ ] Check notification API
  - [ ] Test mark as read

## Phase 3: Direct API Testing
- [ ] Products API
  - [ ] GET /api/[tenant]/products
  - [ ] POST /api/[tenant]/products
  - [ ] GET /api/[tenant]/products/[id]
  - [ ] PUT /api/[tenant]/products/[id]
  - [ ] DELETE /api/[tenant]/products/[id]
- [ ] Customers API
  - [ ] GET /api/[tenant]/customers
  - [ ] POST /api/[tenant]/customers
  - [ ] GET /api/[tenant]/customers/[id]
  - [ ] PUT /api/[tenant]/customers/[id]
- [ ] Orders API
  - [ ] GET /api/[tenant]/orders
  - [ ] POST /api/[tenant]/orders
  - [ ] GET /api/[tenant]/orders/[id]
  - [ ] PUT /api/[tenant]/orders/[id]
- [ ] Analytics API
  - [ ] GET /api/[tenant]/analytics/overview
  - [ ] GET /api/[tenant]/analytics/inventory
- [ ] Dashboard API
  - [ ] GET /api/[tenant]/dashboard/stats
  - [ ] POST /api/[tenant]/dashboard/refresh
- [ ] POS API
  - [ ] POST /api/[tenant]/pos/sale
- [ ] Notifications API
  - [ ] GET /api/[tenant]/notifications
- [ ] Inngest API
  - [ ] GET /api/inngest
  - [ ] POST /api/inngest (webhook)
- [ ] Payment Webhook
  - [ ] POST /api/webhook/payment

## Phase 4: Integration Testing
- [x] Supabase Integration
  - [x] Verify data persistence after API calls
  - [x] Check tenant isolation
  - [x] Validate foreign key constraints
- [x] PowerSync Integration
  - [x] Check PowerSync schema definition
  - [ ] Test offline mode (if applicable)
  - [ ] Verify sync queue

## Phase 5: Documentation
- [x] Create API status report
- [x] Document working endpoints (✅)
- [x] Document failing endpoints (❌)
- [x] Document authentication issues
- [x] Provide fix recommendations
- [x] Create final walkthrough

## Testing Notes
- Tenant ID: `bc80d145-6418-4503-8630-70b3c9a6a1db`
- Base URL: `http://localhost:3000`
- Authentication: Demo mode enabled (auth checks commented out)
