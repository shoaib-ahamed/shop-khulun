# 🚀 Complete Implementation Guide

## Overview

This guide covers the complete implementation of the multi-tenant SaaS architecture with **React Query**, **Inngest**, and **offline-first** capabilities for optimal UX.

## 📦 Package Installation

Install all required dependencies:

```bash
# Core dependencies
npm install @supabase/supabase-js
npm install @tanstack/react-query
npm install @tanstack/react-query-devtools
npm install sonner  # Toast notifications
npm install inngest  # Background jobs

# UI dependencies (shadcn/ui)
npm install @radix-ui/react-slot
npm install class-variance-authority
npm install clsx
npm install tailwind-merge
npm install lucide-react

# Optional but recommended
npm install zustand  # State management
npm install zod  # Schema validation
```

## 🏗️ Setup Instructions

### 1. Database Schema

Import the complete schema:

```sql
-- In Supabase SQL Editor
\i complete-schema.sql
```

Or copy-paste from `complete-schema.sql`.

### 2. Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxx

# Inngest
INNGEST_SIGNING_KEY=xxx

# API Base URL
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

### 3. TypeScript Configuration

Update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### 4. Path Aliases

Update `vite.config.ts` or `next.config.ts`:

```typescript
// next.config.ts
import path from 'path';

const nextConfig = {
  experimental: {
    typedRoutes: true,
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': path.resolve(__dirname, './'),
    };
    return config;
  },
};

export default nextConfig;
```

## 🎯 Key Features Implementation

### React Query Setup

**1. Query Provider** (`components/providers/query-provider.tsx`)

```tsx
import { QueryProvider } from '@/components/providers/query-provider';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
```

**2. Toast Provider** (`components/providers/toast-provider.tsx`)

```tsx
import { ToastProvider } from '@/components/providers/toast-provider';

export default function App({ children }) {
  return (
    <QueryProvider>
      {children}
      <ToastProvider />
    </QueryProvider>
  );
}
```

### Inngest Setup

**1. Client Configuration** (`lib/inngest/client.ts`)

```typescript
import { Inngest } from 'inngest';

export const inngest = new Inngest({
  id: 'shop-khulun',
  // Add event schemas
});
```

**2. Deploy Functions**

```bash
npx inngest dev  # Development
npx inngest deploy  # Production
```

### API Routes Usage

**1. Dashboard Stats**

```typescript
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/react-query';

function Dashboard({ tenantId }) {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', 'stats', tenantId],
    queryFn: () => api.dashboard.getStats(tenantId),
  });

  return <StatsCard stats={data} loading={isLoading} />;
}
```

**2. Products with Search**

```typescript
import { useProductSearch } from '@/hooks/use-products';

function ProductSearch({ tenantId, query }) {
  const { data, isLoading } = useProductSearch(tenantId, query, 'en');

  return <ProductList products={data} loading={isLoading} />;
}
```

**3. Orders with Optimistic Updates**

```typescript
import { useCreateOrder } from '@/hooks/use-orders';

function OrderForm({ tenantId }) {
  const createOrder = useCreateOrder();

  const handleSubmit = async (orderData) => {
    await createOrder.mutateAsync({ tenantId, order: orderData });
    // Optimistic update handled automatically
  };

  return <Form onSubmit={handleSubmit} loading={createOrder.isPending} />;
}
```

### Offline Sync

**1. Hook Usage**

```typescript
import { useOfflineSync } from '@/hooks/use-offline-sync';

function POSScreen({ tenantId }) {
  const { isOnline, addOfflineOrder, pendingCount } = useOfflineSync(tenantId);

  const handleSale = async (sale) => {
    if (isOnline) {
      // Sell online
      await api.pos.quickSale(tenantId, sale);
    } else {
      // Queue offline
      addOfflineOrder({
        tenantId,
        ...sale,
      });
    }
  };

  return (
    <div>
      <StatusBadge online={isOnline} pending={pendingCount} />
      <SaleForm onSale={handleSale} />
    </div>
  );
}
```

**2. Automatic Sync**

```typescript
useEffect(() => {
  if (isOnline && pendingCount > 0) {
    // Auto-sync when back online
    syncOfflineData();
  }
}, [isOnline, pendingCount]);
```

## 🎨 UI Components Examples

### Stats Card with Real-time Updates

```tsx
import { StatsCard } from '@/components/dashboard/stats-card';

function Dashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        tenantId="tenant-123"
        title="Today's Sales"
        metric="today_sales"
        icon="dollar"
        color="green"
      />
      <StatsCard
        tenantId="tenant-123"
        title="Pending Orders"
        metric="pending_orders"
        icon="trending"
        color="blue"
      />
      <StatsCard
        tenantId="tenant-123"
        title="Low Stock Products"
        metric="low_stock_products"
        icon="package"
        color="yellow"
      />
      <StatsCard
        tenantId="tenant-123"
        title="New Customers"
        metric="new_customers_today"
        icon="users"
        color="purple"
      />
    </div>
  );
}
```

### Product List with Search

```tsx
import { ProductList } from '@/components/products/product-list';

function ProductsPage() {
  return (
    <div className="container mx-auto p-6">
      <ProductList tenantId="tenant-123" showOfflineIndicator />
    </div>
  );
}
```

### Order Form (POS)

```tsx
import { OrderForm } from '@/components/orders/order-form';

function POSPage() {
  const { data: products } = useProducts('tenant-123');

  return (
    <OrderForm
      tenantId="tenant-123"
      products={products || []}
    />
  );
}
```

## 🔄 Background Jobs with Inngest

### Event Triggers

**1. Order Created**

```typescript
import { InngestClient } from '@/lib/inngest/functions';

const handleOrderCreated = async (order) => {
  // Send notification
  await InngestClient.sendNotification({
    tenantId: order.tenantId,
    type: 'order_new',
    title: 'New Order',
    message: `Order #${order.orderNumber}`,
  });

  // Send SMS
  await InngestClient.sendSMS({
    tenantId: order.tenantId,
    to: order.customerPhone,
    message: `Your order #${order.orderNumber} has been confirmed`,
    template: 'order_confirmation',
  });
};
```

**2. Low Stock Alert**

```typescript
const handleLowStock = async (product, stock) => {
  await InngestClient.checkLowStock({
    tenantId: product.tenantId,
    productId: product.id,
    productName: product.nameEn,
    currentStock: stock,
    threshold: product.lowStockThreshold,
  });
};
```

**3. Daily Reports**

```typescript
// Schedule daily report at 11:59 PM
inngest.schedule('0 23 * * *', {
  name: 'generate-daily-report',
  data: { tenantId: 'tenant-123', date: new Date().toISOString().split('T')[0] },
});
```

## 📊 Performance Optimizations

### 1. Query Configuration

```typescript
// Aggressive caching for stable data
const { data } = useQuery({
  queryKey: ['products', tenantId],
  queryFn: () => api.products.getAll(tenantId),
  // 5 minutes stale time
  staleTime: 5 * 60 * 1000,
  // 10 minutes garbage collection
  gcTime: 10 * 60 * 1000,
});

// Real-time data (frequent updates)
const { data } = useQuery({
  queryKey: ['dashboard', 'stats', tenantId],
  queryFn: () => api.dashboard.getStats(tenantId),
  // Refetch every 30 seconds
  refetchInterval: 30 * 1000,
  // Don't refetch on window focus (already frequent)
  refetchOnWindowFocus: false,
});
```

### 2. Optimistic Updates

```typescript
const updateProduct = useUpdateProduct();

const handleQuickUpdate = async (id, updates) => {
  updateProduct.mutate(
    { tenantId, id, updates },
    {
      onMutate: async (variables) => {
        // Optimistic update before server response
        queryClient.cancelQueries({ queryKey: queryKeys.products.details(tenantId, id) });

        const snapshot = queryClient.getQueryData(queryKeys.products.details(tenantId, id));
        queryClient.setQueryData(queryKeys.products.details(tenantId, id), (old: any) => ({
          ...old,
          data: { ...old?.data, ...updates },
        }));

        return { snapshot };
      },
      onError: (err, variables, context) => {
        // Rollback on error
        queryClient.setQueryData(
          queryKeys.products.details(variables.tenantId, variables.id),
          context?.snapshot
        );
      },
    }
  );
};
```

### 3. Pagination

```typescript
const [page, setPage] = useState(1);
const [hasMore, setHasMore] = useState(true);

const { data, isLoading } = useQuery({
  queryKey: ['products', tenantId, { page, limit: 20 }],
  queryFn: () => api.products.getAll(tenantId, { page, limit: 20 }),
});

useEffect(() => {
  if (data?.pagination) {
    setHasMore(data.pagination.page < data.pagination.totalPages);
  }
}, [data]);
```

## 🛡️ Error Handling

### 1. Query Error Boundary

```tsx
class QueryErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Query error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center p-8">
          <h2 className="text-2xl font-bold text-destructive">Something went wrong</h2>
          <p className="text-muted-foreground mt-2">{this.state.error?.message}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Reload
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

### 2. Mutation Error Handling

```typescript
const createOrder = useCreateOrder();

useEffect(() => {
  if (createOrder.isError) {
    toast.error(createOrder.error.message || 'Failed to create order');
  }
}, [createOrder.isError, createOrder.error]);
```

## 🎯 Best Practices

### 1. Query Keys

```typescript
// Good: Hierarchical and descriptive
queryKeys.products.details(tenantId, id)

// Bad: Generic
['product', id]
```

### 2. Caching Strategy

```typescript
// Static data: Long cache time
const { data } = useQuery({
  queryKey: ['categories', tenantId],
  queryFn: () => api.categories.getAll(tenantId),
  staleTime: 30 * 60 * 1000, // 30 minutes
});

// Dynamic data: Short cache time
const { data } = useQuery({
  queryKey: ['dashboard', 'stats', tenantId],
  queryFn: () => api.dashboard.getStats(tenantId),
  staleTime: 60 * 1000, // 1 minute
});
```

### 3. Offline-First

```typescript
// Always provide offline experience
const { isOnline, addOfflineOrder } = useOfflineSync(tenantId);

const handleAction = async (data) => {
  try {
    if (isOnline) {
      await api.someEndpoint(tenantId, data);
    } else {
      addOfflineOrder({ tenantId, ...data });
      toast.success('Saved offline');
    }
  } catch (error) {
    toast.error('Action failed');
  }
};
```

## 📚 Additional Resources

- **React Query**: https://tanstack.com/query/v5/docs/framework/react/overview
- **Inngest**: https://www.inngest.com/docs
- **Next.js**: https://nextjs.org/blog/next-16
- **Sonner (Toasts)**: https://sonner.vercel.app

## 🎉 Conclusion

This architecture provides:

✅ **Optimistic Updates** - Instant UI feedback
✅ **Smart Caching** - Reduced network requests
✅ **Offline Support** - Works without internet
✅ **Background Jobs** - Async processing
✅ **Real-time Sync** - Automatic data updates
✅ **Error Recovery** - Graceful error handling
✅ **Type Safety** - Full TypeScript support
✅ **Performance** - Optimized queries and updates

Start building with these patterns and you'll have a production-ready, user-friendly application!
