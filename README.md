# Multi-Tenant SaaS for Bangladesh Retail Market

## 📋 Overview

A comprehensive, production-ready multi-tenant SaaS platform built for Bangladesh's retail market with offline-first capabilities, Bengali/English multi-language support, and multi-currency pricing.

## ✨ Features

### Core Features
- **Multi-Tenant Architecture** - Isolated data per tenant with row-level security
- **Offline-First POS** - PowerSync integration for offline transaction capability
- **Multi-Language** - Bengali (বাংলা) and English support
- **Multi-Currency** - BDT primary, USD/EUR/INR secondary with real-time conversion
- **Real-time Dashboard** - Live updates with Supabase Realtime
- **POS System** - Cash management, shift tracking, receipt printing
- **Inventory Management** - Stock tracking, low stock alerts, barcode scanning
- **Customer Management** - Loyalty points, tiered membership, credit management
- **Analytics** - Sales reports, product performance, customer insights
- **Mobile Responsive** - Works on all devices

### Bangladesh-Specific
- **Phone Number Primary ID** - Phone as main customer identifier
- **Mobile Banking** - bKash, Nagad, Rocket payment integrations
- **bKash/Nagad Webhooks** - Automated payment confirmation
- **VAT Support** - Bangladesh tax compliance
- **Bengali Font Support** - Proper rendering of Bengali text
- **Bangladesh Address Format** - Local address structures

### Advanced Features
- **Gift Cards** - Digital gift card system
- **Coupons & Promotions** - Discount campaigns
- **Returns & Refunds** - Complete return management
- **Expense Tracking** - Business expense monitoring
- **Multi-Location** - Support for retail chains
- **Product Reviews** - Customer feedback system
- **Webhooks** - Third-party integrations
- **Audit Logging** - Complete audit trail
- **Data Export** - CSV, Excel, JSON export capabilities

## 🗄️ Database Schema

### Tables Overview

| Table | Purpose | Records |
|-------|---------|---------|
| `tenants` | Multi-tenant configuration | Unlimited |
| `locations` | Store locations (multi-branch) | Per tenant |
| `users` | User accounts with roles | Per tenant |
| `categories` | Product categories | Per tenant |
| `products` | Inventory items | Max per plan |
| `customers` | Customer database | Unlimited |
| `suppliers` | Vendor management | Per tenant |
| `orders` | Sales orders | Unlimited |
| `order_items` | Order line items | Per order |
| `payments` | Payment records | Per order |
| `inventory_movements` | Stock audit trail | Millions |
| `pos_sessions` | POS shift tracking | Daily |
| `purchase_orders` | Procurement | Per supplier |
| `gift_cards` | Gift card management | Per tenant |
| `coupons` | Discount codes | Per tenant |
| `returns` | Return management | Per customer |
| `promotions` | Marketing campaigns | Per tenant |
| `notifications` | Real-time alerts | Per user |
| `analytics_events` | Event tracking | Millions |
| `offline_sync_queue` | PowerSync queue | Local-first |
| `webhook_endpoints` | Integrations | Per tenant |
| `audit_logs` | Security audit | All changes |

### Key Features

#### 1. Multi-Tenancy
- Complete data isolation with `tenant_id`
- Row Level Security (RLS) policies
- Per-tenant configuration
- Subdomain-based routing

#### 2. Multi-Language
```sql
-- Products have both language fields
name_en TEXT NOT NULL,  -- "Laptop"
name_bn TEXT,           -- "ল্যাপটপ"
description_en TEXT,    -- "High performance laptop"
description_bn TEXT,    -- "উচ্চ কার্যক্ষমতার ল্যাপটপ"
```

#### 3. Multi-Currency
```sql
-- All monetary fields have both currencies
base_price_bdt DECIMAL(12,2) NOT NULL,
base_price_usd DECIMAL(12,2) NOT NULL,
cost_price_bdt DECIMAL(12,2),
cost_price_usd DECIMAL(12,2),

-- Automatic calculations
margin_percentage DECIMAL(5,2) GENERATED ALWAYS AS (...) STORED,
```

#### 4. Offline-First
```sql
-- Sync queue for offline operations
CREATE TABLE offline_sync_queue (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  table_name TEXT NOT NULL,
  operation TEXT CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  payload JSONB NOT NULL,
  priority INTEGER DEFAULT 5,
  status TEXT DEFAULT 'pending'
);
```

#### 5. Real-time Updates
```sql
-- Notifications for UI
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  type TEXT CHECK (type IN ('order_new', 'low_stock', 'payment_received')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false
);
```

## 🚀 Setup Instructions

### 1. Database Setup

#### Create Supabase Project
```bash
# Go to https://supabase.com
# Create new project
# Note down:
# - Project URL
# - Anon Key
# - Service Role Key
```

#### Run Schema
```sql
-- In Supabase SQL Editor, run:
\i complete-schema.sql

-- Or import the file through UI:
-- Settings → Database → SQL Editor → New Query → Paste schema → Run
```

#### Configure RLS
```sql
-- Policies are auto-created, verify with:
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'public';
```

### 2. Environment Variables

#### Supabase
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx
```

#### PowerSync
```bash
# PowerSync configuration
POWERSYNC_URL=https://sync.powersync.co
POWERSYNC_API_KEY=xxx
```

#### Payment Gateways
```bash
# bKash
BKASH_API_KEY=xxx
BKASH_API_SECRET=xxx
BKASH_USERNAME=xxx

# Nagad
NAGAD_API_KEY=xxx
NAGAD_API_SECRET=xxx

# Rocket
ROCKET_API_KEY=xxx
ROCKET_API_SECRET=xxx
```

#### SMS Provider
```bash
# SSL Wireless / BanglaSMS
SMS_API_KEY=xxx
SMS_API_SECRET=xxx
SMS_SENDER=xxx
```

### 3. Install Dependencies

```bash
# Next.js app
npm install @supabase/supabase-js
npm install powersync-sql react-native-sqlite-storage
npm install zustand react-query

# UI components
npm install lucide-react  # Icons
npm install tailwindcss   # Styling
npm install react-hook-form
```

### 4. API Routes Structure

```
app/api/
├── [tenant]/
│   ├── dashboard/
│   │   ├── stats/
│   │   │   └── route.ts
│   │   └── refresh/
│   │       └── route.ts
│   ├── products/
│   │   ├── route.ts
│   │   ├── [id]/
│   │   │   └── route.ts
│   │   ├── search/
│   │   │   └── route.ts
│   │   └── bulk/
│   │       └── route.ts
│   ├── orders/
│   │   ├── route.ts
│   │   ├── [id]/
│   │   │   └── route.ts
│   │   └── sync/
│   │       └── route.ts
│   ├── customers/
│   │   ├── route.ts
│   │   ├── [id]/
│   │   │   └── route.ts
│   │   └── search/
│   │       └── route.ts
│   ├── pos/
│   │   ├── session/
│   │   │   └── route.ts
│   │   ├── session/
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   └── sale/
│   │       └── route.ts
│   ├── analytics/
│   │   ├── sales/
│   │   │   └── route.ts
│   │   └── inventory/
│   │       └── route.ts
│   └── notifications/
│       ├── route.ts
│       └── [id]/
│           └── read/
│               └── route.ts
└── webhook/
    ├── bkash/
    │   └── route.ts
    └── nagad/
        └── route.ts
```

### 5. Middleware Setup

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const subdomain = hostname.split('.')[0];

  // Tenant storefront
  if (subdomain !== 'www' && subdomain !== 'app') {
    // Lookup tenant by subdomain
    // Set tenant context headers
  }

  return NextResponse.next();
}
```

## 💻 Usage Examples

### 1. Create Order (POS)

```typescript
import { supabase } from './supabase';

async function createOrder(tenantId: string, orderData: any) {
  const { data, error } = await supabase.rpc('create_order_with_items', {
    p_tenant_id: tenantId,
    p_customer_id: orderData.customer_id,
    p_items: orderData.items,
    p_payment_method: orderData.payment_method
  });

  if (error) throw error;
  return data;
}
```

### 2. Search Products (Bengali)

```typescript
async function searchProducts(tenantId: string, query: string, lang: 'en' | 'bn') {
  const { data, error } = await supabase.rpc('search_products', {
    p_tenant_id: tenantId,
    p_query: query,
    p_language: lang
  });

  return data;
}

// Usage
const products = await searchProducts('tenant-123', 'ল্যাপটপ', 'bn');
```

### 3. Real-time Subscription

```typescript
import { setupDashboardRealtime } from './realtime-subscriptions';

const subscriptions = setupDashboardRealtime('tenant-123');

// Listen for new orders
window.addEventListener('notification:show', (event) => {
  console.log('New notification:', event.detail);
});

// Cleanup
function cleanup() {
  subscriptions.orders.unsubscribe();
  subscriptions.inventory.unsubscribe();
}
```

### 4. PowerSync Setup

```typescript
import { PowerSync } from 'powersync';
import { powerSyncSchema } from './power-sync-types';

const powersync = new PowerSync({
  schema: powerSyncSchema,
  endpoint: POWERSYNC_URL,
  credentials: {
    apiKey: POWERSYNC_API_KEY
  }
});

// Connect to Supabase
await powersync.connect({
  client: supabase,
  restore: getAuth(),
  rules: syncRules
});
```

### 5. Dashboard Stats

```typescript
async function getDashboardStats(tenantId: string) {
  const { data, error } = await supabase.rpc('get_dashboard_stats', {
    p_tenant_id: tenantId
  });

  return data;
}

// Returns:
// {
//   "today_sales": 15000.50,
//   "pending_orders": 5,
//   "low_stock_products": 12,
//   "new_customers_today": 3
// }
```

## 📊 Analytics Queries

### Sales Overview
```sql
SELECT
  DATE(created_at) as date,
  COUNT(*) as orders,
  SUM(total) as revenue,
  AVG(total) as avg_order_value
FROM orders
WHERE tenant_id = $1
AND status != 'cancelled'
GROUP BY DATE(created_at)
ORDER BY date DESC;
```

### Top Products
```sql
SELECT
  p.name_en,
  p.sku,
  SUM(oi.quantity) as total_sold,
  SUM(oi.total) as total_revenue
FROM order_items oi
JOIN products p ON oi.product_id = p.id
JOIN orders o ON oi.order_id = o.id
WHERE o.tenant_id = $1
AND o.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY p.id, p.name_en, p.sku
ORDER BY total_revenue DESC
LIMIT 10;
```

### Low Stock Report
```sql
SELECT
  p.name_en,
  p.sku,
  p.stock_quantity,
  p.low_stock_threshold,
  c.name_en as category
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
WHERE p.tenant_id = $1
AND p.track_inventory = true
AND p.stock_quantity < p.low_stock_threshold
AND p.is_active = true;
```

## 🔐 Security Features

### Row Level Security
```sql
-- Every table has RLS enabled
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Policy for tenant isolation
CREATE POLICY "tenant_isolation" ON products
  FOR ALL
  USING (tenant_id = auth.jwt() ->> 'tenant_id'::text);
```

### Audit Logging
```sql
-- Automatic audit trail
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID NOT NULL,
  operation TEXT CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  old_values JSONB,
  new_values JSONB,
  changed_by UUID,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### API Rate Limiting
```typescript
// Middleware rate limiting
const rateLimiter = {
  windowMs: 60 * 60 * 1000, // 1 hour
  max: request.tenant_plan === 'free' ? 100 : 1000,
  keyGenerator: (req) => req.headers.get('x-tenant-id') || 'anonymous'
};
```

## 🎨 UI Components

### Dashboard Widgets
- Sales Summary Card
- Orders List
- Low Stock Alert
- Top Products Chart
- Recent Activity
- Online Users (Presence)

### POS Interface
- Product Grid with Images
- Cart with Items
- Customer Lookup
- Payment Methods (Cash, bKash, Nagad, Card)
- Receipt Preview
- Shift Management

### Mobile App
- Offline-first UI
- Barcode Scanner
- Camera Integration
- Push Notifications
- GPS Location (delivery)

## 📱 Mobile App (React Native)

### Install
```bash
npx expo init shop-khulun-mobile
cd shop-khulun-mobile
npm install @powersync/react-native-sqlite-storage
npm install @supabase/supabase-js
```

### Sync Configuration
```typescript
import { PowerSync } from '@powersync/react-native-sqlite-storage';

const powerSync = new PowerSync({
  schema: powerSyncSchema,
  database: await SQLite.loadDatabase('shop_khulun.db'),
  endpoint: POWERSYNC_URL,
  credentials: { apiKey: POWERSYNC_API_KEY }
});

// Connect
await powerSync.connect({
  client: supabase,
  restore: await getAuth()
});
```

### Offline POS
```typescript
function OfflinePOS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  // Fetch from local PowerSync
  useEffect(() => {
    const loadProducts = async () => {
      const result = await powerSync.fetch('SELECT * FROM products WHERE is_active = true');
      setProducts(result.rows);
    };
    loadProducts();
  }, []);

  // Add to cart
  const addToCart = (product) => {
    setCart([...cart, { ...product, quantity: 1 }]);
  };

  // Process sale (syncs when online)
  const processSale = async () => {
    const orderId = 'offline-' + Date.now();
    await powerSync.put('offline_orders', {
      id: orderId,
      tenant_id: tenantId,
      order_data: JSON.stringify({ items: cart, total: calculateTotal(cart) }),
      sync_status: 'pending'
    });
  };

  return (
    <View>
      <ProductGrid products={products} onAdd={addToCart} />
      <Cart cart={cart} onProcess={processSale} />
    </View>
  );
}
```

## 🧪 Testing

### Unit Tests
```bash
npm install --save-dev jest @testing-library/react
```

```typescript
// __tests__/products.test.ts
import { render, screen } from '@testing-library/react';
import { ProductList } from '../components/ProductList';

test('renders product list', () => {
  render(<ProductList products={mockProducts} />);
  expect(screen.getByText('Laptop')).toBeInTheDocument();
});
```

### Integration Tests
```bash
npm install --save-dev cypress
```

```typescript
// cypress/integration/pos.spec.ts
describe('POS Sale', () => {
  it('should process a sale', () => {
    cy.visit('/pos');
    cy.get('[data-testid="product-1"]').click();
    cy.get('[data-testid="checkout-button"]').click();
    cy.get('[data-testid="payment-method"]').select('cash');
    cy.get('[data-testid="confirm-payment"]').click();
    cy.contains('Order completed').should('be.visible');
  });
});
```

## 📦 Deployment

### Vercel (Frontend)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Supabase (Database)
- Automatically hosted by Supabase
- Backup: Daily automatic backups
- Restore: Point-in-time recovery

### Edge Functions
```bash
# Deploy to Supabase
supabase functions deploy process-offline-orders
supabase functions deploy generate-analytics
supabase functions deploy handle-webhook
supabase functions deploy send-sms

# Set secrets
supabase secrets set BKASH_API_KEY=xxx
supabase secrets set SMS_API_KEY=xxx
```

## 🔧 Configuration

### Tenant Settings
```json
{
  "plan": "starter",
  "pos_enabled": true,
  "online_store_enabled": true,
  "sms_enabled": true,
  "sms_credits": 100,
  "theme": {
    "primary_color": "#059669",
    "dark_mode": false,
    "language": "en"
  }
}
```

### Payment Gateway Config
```json
{
  "gateway": "bkash",
  "is_enabled": true,
  "config": {
    "app_key": "xxx",
    "app_secret": "xxx",
    "username": "xxx",
    "webhook_secret": "xxx"
  },
  "fees_percentage": 1.5
}
```

## 📈 Performance

### Indexes
- All foreign keys indexed
- Composite indexes for common queries
- Full-text search indexes (English & Bengali)
- Partial indexes for status filters

### Caching
- React Query for client caching
- Supabase auth cache
- PowerSync local SQLite cache

### Optimization
- Pagination on all list endpoints
- Selective field fetching
- Real-time only for active sessions
- Lazy loading for images

## 🚨 Monitoring

### Logs
```typescript
// Application logs
console.log('Order created:', orderId);

// Database logs - available in Supabase Dashboard
// - Query performance
// - Connection errors
// - RLS violations
```

### Metrics
- Daily Active Users (DAU)
- Orders per day
- API response times
- Error rates
- Sync success rate

### Alerts
- High error rate (>5%)
- Failed sync rate (>1%)
- Database connection issues
- Payment gateway failures

## 📚 Documentation

### API Documentation
- Swagger/OpenAPI: `/api/docs`
- Postman Collection: Available in repo
- GraphQL Endpoint: `/api/graphql`

### User Guide
- Admin Guide: `/docs/admin`
- POS User Manual: `/docs/pos`
- Customer Portal: `/docs/customer`

## 🤝 Contributing

### Development Setup
```bash
git clone https://github.com/your-org/shop-khulun.git
cd shop-khulun

# Install dependencies
npm install

# Setup database
psql -h db.xx.supabase.co -U postgres < complete-schema.sql

# Run dev server
npm run dev
```

### Code Style
- ESLint + Prettier
- TypeScript strict mode
- Conventional Commits
- Unit tests required

## 📄 License

Proprietary - All rights reserved

## 🆘 Support

- Documentation: https://docs.shop-khulun.com
- Email: support@shop-khulun.com
- WhatsApp: +880-xxx-xxxx

## 🎯 Roadmap

### Q1 2024
- [ ] Mobile app (React Native)
- [ ] Advanced analytics
- [ ] Multi-language receipts
- [ ] Barcode printing

### Q2 2024
- [ ] Marketplace integration
- [ ] Accounting export (Tally, Zoho)
- [ ] API for third-party apps
- [ ] White-label solution

### Q3 2024
- [ ] AI-powered recommendations
- [ ] Predictive inventory
- [ ] Loyalty program
- [ ] Franchise management

## 🏆 Credits

Built with:
- [PostgreSQL](https://postgresql.org) - Database
- [Supabase](https://supabase.com) - Backend
- [PowerSync](https://powersync.com) - Offline sync
- [Next.js](https://nextjs.org) - Frontend
- [React Native](https://reactnative.dev) - Mobile
- [Tailwind CSS](https://tailwindcss.com) - Styling
- [Lucide](https://lucide.dev) - Icons

---

**Built with ❤️ for Bangladesh's retail market**

