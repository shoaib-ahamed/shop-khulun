# 🏗️ System Architecture

## 📊 Overall Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │  Dashboard   │  │     POS      │  │  Storefront  │        │
│  │   (React)    │  │   (React)    │  │   (React)    │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
│         │                 │                 │                  │
│  ┌──────▼───────┐  ┌──────▼──────┐  ┌──────▼───────┐        │
│  │ React Query  │  │   Offline   │  │  Real-time   │        │
│  │  (Cache)     │  │   Queue     │  │  Subscriptions│        │
│  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘        │
│         │                 │                 │                  │
└─────────┼─────────────────┼─────────────────┼──────────────────┘
          │                 │                 │
          ▼                 ▼                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API LAYER (Next.js)                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Dashboard  │  │   Products   │  │    Orders    │        │
│  │    API       │  │     API      │  │     API      │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
│         │                 │                 │                  │
│  ┌──────▼───────┐  ┌──────▼──────┐  ┌──────▼───────┐        │
│  │  Customers   │  │     POS     │  │ Notifications │        │
│  │     API      │  │     API     │  │     API       │        │
│  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘        │
│         │                 │                 │                  │
│  ┌──────▼───────┐  ┌──────▼──────┐  ┌──────▼───────┐        │
│  │  Analytics   │  │   Webhooks  │  │   Middleware  │        │
│  │     API      │  │     (BD)    │  │ (Auth/Tenant) │        │
│  └──────────────┘  └─────────────┘  └───────────────┘        │
│                                                                     │
└─────────┬───────────────────────────────────────────────┬───────┘
          │                                             │
          ▼                                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKGROUND JOBS (Inngest)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Offline    │  │ Notifications│  │  Daily       │        │
│  │    Sync      │  │   (SMS/Email)│  │  Reports     │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
│         │                 │                 │                  │
│  ┌──────▼───────┐  ┌──────▼──────┐  ┌──────▼───────┐        │
│  │ Low Stock    │  │  Payment    │  │  Data        │        │
│  │   Alerts     │  │  Webhooks   │  │  Cleanup     │        │
│  └──────────────┘  └─────────────┘  └───────────────┘        │
│                                                                     │
└─────────┬───────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (Supabase PostgreSQL)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐         │
│  │ Tenants  │ │  Users   │ │ Products │ │ Customers│         │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘         │
│       │            │            │            │               │
│  ┌────▼─────┐ ┌────▼─────┐ ┌────▼─────┐ ┌────▼─────┐         │
│  │  Orders  │ │OrderItems│ │Inventory │ │   POS    │         │
│  │          │ │          │ │ Movements│ │ Sessions │         │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘         │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  RLS (Row Level Security) - Tenant Isolation              │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow

### 1. Order Creation Flow

```
User clicks "Complete Sale"
    │
    ├─► Check: Online or Offline?
    │
    ├─► Online: ───────────────┐
    │                           │
    │  1. Create order (API)    │
    │  2. Update inventory      │
    │  3. Trigger notifications │
    │  4. Show success          │
    │                           │
    └───────────────────────────┤
                                │
    ┌─► Offline: ───────────────┘
    │
    │  1. Save to local storage
    │  2. Show "Saved Offline"
    │  3. Queue for sync
    │  4. Auto-sync when online
```

### 2. Low Stock Alert Flow

```
Stock quantity updates
    │
    ├─► Check: Below threshold?
    │
    └─► Yes ──► Trigger Inngest job
                │
                ├─► Send in-app notification
                ├─► Send SMS to manager
                ├─► Send email to admin
                └─► Log to audit trail
```

### 3. Real-time Dashboard Flow

```
User opens dashboard
    │
    ├─► Fetch stats (API)
    │   │
    │   ├─► Today sales
    │   ├─► Pending orders
    │   ├─► Low stock products
    │   └─► New customers
    │
    ├─► Subscribe to realtime
    │   │
    │   ├─► Listen for new orders
    │   ├─► Listen for stock changes
    │   └─► Listen for updates
    │
    └─► Auto-refresh every 30s
```

---

## 🏢 Multi-Tenant Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     TENANT ISOLATION                            │
├──────────────────────────────────────────────────────────────┤
│                                                                  │
│  Tenant 1 (myshop.zatiq.com)          Tenant 2 (store2.zatiq.com) │
│  ──────────────────────────────        ────────────────────────  │
│  │                                  │                          │
│  ├── Data: Isolated (tenant_id)    ├── Data: Isolated         │
│  ├── Users: 5 users               ├── Users: 3 users         │
│  ├── Products: 500 items           ├── Products: 200 items   │
│  ├── Orders: 1,250                 ├── Orders: 450           │
│  └── Plan: Starter                 └── Plan: Free            │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │  Row Level Security (RLS)                               │  │
│  │  ─────────────────────────────────────────────────────  │  │
│  │  users.tenant_id = auth.jwt().tenant_id                 │  │
│  │  products.tenant_id = auth.jwt().tenant_id              │  │
│  │  orders.tenant_id = auth.jwt().tenant_id                │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Offline-First Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         OFFLINE SYNC                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐         ┌─────────────┐         ┌──────────┐  │
│  │   Online    │◄───────►│  Sync       │◄───────►│  Offline │  │
│  │             │         │  Manager    │         │  Queue   │  │
│  └─────────────┘         └─────────────┘         └──────────┘  │
│         │                       │                       │       │
│         │                       │                       │       │
│    ┌────▼────┐            ┌─────▼─────┐          ┌─────▼────┐  │
│    │Supabase │            │  Local    │          │ IndexedDB│  │
│    │Database │            │ Storage   │          │ (Mobile) │  │
│    └─────────┘            └───────────┘          └──────────┘  │
│                                                                   │
│  Flow:                                                            │
│  1. User creates order (offline)                                 │
│  2. Save to local storage                                         │
│  3. Mark as "pending sync"                                        │
│  4. When online:                                                  │
│     a. Batch all pending orders                                   │
│     b. Send to server                                             │
│     c. Update local status                                        │
│     d. Show success notification                                  │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🎯 React Query Cache Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                     QUERY CACHE LAYERS                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  L1: In-Memory Cache (React Query)                              │
│  ─────────────────────────────────────                          │
│  • Active queries: 5-10 items                                   │
│  • Duration: 5-30 minutes                                      │
│  • Scope: Current session                                      │
│                                                                   │
│  L2: Local Storage Cache                                        │
│  ──────────────────────────────                                │
│  • Persisted queries                                            │
│  • Duration: Days to weeks                                     │
│  • Scope: Browser                                              │
│                                                                   │
│  L3: Server Cache (Supabase)                                    │
│  ──────────────────────────────                                │
│  • Database results                                             │
│  • Duration: Permanent                                         │
│  • Scope: Shared across users                                  │
│                                                                   │
│  Cache Flow:                                                    │
│  1. Query triggered                                             │
│  2. Check L1 → Found? Return!                                   │
│  3. Not found? Check L2 → Found? Return + Update L1!           │
│  4. Not found? Query L3 → Return + Update L1 & L2!             │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔔 Background Jobs Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    INNGEST EVENT PROCESSING                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Event Triggers:                                                  │
│  ────────────────                                                │
│                                                                   │
│  1. order.created                                               │
│     ├─► Update dashboard stats                                  │
│     ├─► Send SMS notification                                   │
│     ├─► Send email receipt                                      │
│     └─► Log analytics event                                     │
│                                                                   │
│  2. inventory.low_stock                                         │
│     ├─► Send in-app alert                                       │
│     ├─► Send SMS to manager                                     │
│     ├─► Send email to admin                                     │
│     └─► Create purchase order suggestion                        │
│                                                                   │
│  3. analytics.daily_report                                      │
│     ├─► Generate report data                                    │
│     ├─► Store in database                                       │
│     ├─► Send email to owner                                     │
│     └─► Archive old data                                        │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  Job Queue (Distributed)                                    │  │
│  │  ─────────────────────────                                  │  │
│  │  • Redis-backed                                            │  │
│  │  • Retry on failure                                        │  │
│  │  • Parallel processing                                     │  │
│  │  • Scheduled jobs                                          │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 📱 Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        UI COMPONENTS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐                                               │
│  │   Layout     │                                               │
│  │   ─────      │                                               │
│  │  - Header    │  ┌──────────────┐                            │
│  │  - Sidebar   │  │   Dashboard  │                            │
│  │  - Footer    │  │   ────────   │                            │
│  └──────┬───────┘  │  - Stats     │                            │
│         │          │  - Charts    │                            │
│         │          │  - Recent    │                            │
│  ┌──────▼───────┐  └──────────────┘                            │
│  │   Routing    │                                               │
│  │   ────────   │  ┌──────────────┐                            │
│  │  - Dashboard │  │     POS      │                            │
│  │  - Products  │  │   ─────      │                            │
│  │  - Orders    │  │  - Product   │                            │
│  │  - Customers │  │  - Cart      │                            │
│  │  - Analytics │  │  - Checkout  │                            │
│  └──────┬───────┘  └──────────────┘                            │
│         │                                                       │
│  ┌──────▼───────┐                                               │
│  │   Providers  │                                               │
│  │   ────────   │                                               │
│  │  - Query     │                                               │
│  │  - Toast     │                                               │
│  │  - Theme     │                                               │
│  └──────────────┘                                               │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  1. Network Level                                               │
│     └─► HTTPS (TLS 1.3)                                         │
│                                                                   │
│  2. Authentication                                              │
│     └─► Supabase Auth (JWT)                                      │
│                                                                   │
│  3. Authorization                                               │
│     ├─► Role-based access                                       │
│     └─► Tenant isolation                                        │
│                                                                   │
│  4. Data Layer                                                  │
│     ├─► Row Level Security (RLS)                                │
│     ├─► SQL injection protection                                │
│     └─► Encrypted at rest                                       │
│                                                                   │
│  5. API Level                                                   │
│     ├─► Rate limiting                                           │
│     ├─► Input validation (Zod)                                  │
│     └─► CORS policies                                           │
│                                                                   │
│  6. Audit                                                       │
│     ├─► All changes logged                                      │
│     └─► IP tracking                                             │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## 📊 Technology Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                         TECH STACK                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  Frontend:                                                      │
│  ├── Next.js 16 (App Router)                                    │
│  ├── React 18                                                    │
│  ├── TypeScript                                                  │
│  ├── Tailwind CSS                                                │
│  ├── shadcn/ui                                                   │
│  └── Lucide Icons                                                │
│                                                                   │
│  Backend:                                                        │
│  ├── Supabase (PostgreSQL)                                      │
│  ├── Next.js API Routes                                          │
│  ├── Inngest (Background Jobs)                                   │
│  └── Edge Functions                                              │
│                                                                   │
│  Data:                                                           │
│  ├── React Query (TanStack)                                      │
│  ├── PowerSync (Offline)                                         │
│  └── Supabase Realtime                                           │
│                                                                   │
│  DevOps:                                                         │
│  ├── Vercel (Deploy)                                             │
│  ├── Supabase (Database)                                         │
│  └── GitHub Actions (CI/CD)                                      │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

**This architecture is production-ready and scales to thousands of tenants! 🚀**
