# Production Integration Guide

This guide walks you through integrating the enhanced API with Supabase and PowerSync for production use.

## Table of Contents

1. [Setup Overview](#setup-overview)
2. [Database Setup](#database-setup)
3. [Authentication Setup](#authentication-setup)
4. [API Integration](#api-integration)
5. [PowerSync Integration](#powersync-integration)
6. [Error Handling](#error-handling)
7. [Rate Limiting](#rate-limiting)
8. [Testing](#testing)
9. [Monitoring & Health Checks](#monitoring--health-checks)
10. [Deployment Checklist](#deployment-checklist)

---

## Setup Overview

### What You Get

✅ **Database Schema** - Complete PostgreSQL schema with RLS policies
✅ **Enhanced API Client** - With retry, deduplication, interceptors
✅ **Error Handling** - Structured errors with recovery
✅ **Optimistic Updates** - Better UX with rollback
✅ **Rate Limiting** - Prevent abuse and ensure stability
✅ **Validation** - Zod schemas for runtime validation
✅ **Health Checks** - Monitor service health
✅ **Testing Utilities** - Comprehensive test suite

### Architecture

```
┌─────────────────┐
│   Next.js App   │
│                 │
│  ┌───────────┐  │
│  │ API Client│  │──┐
│  │ (Retry,   │  │  │
│  │  Dedupe)  │  │  │
│  └───────────┘  │  │
│        │        │  │
│        ▼        │  │
│  ┌───────────┐  │  │
│  │  Error    │  │  │
│  │ Context   │  │  │
│  └───────────┘  │  │
└─────────────────┘  │
         │           │
         ▼           │
┌─────────────────┐  │
│   Supabase      │  │
│   (Auth + DB)   │  │
│                 │  │
│  - PostgreSQL   │  │
│  - Row Level    │  │
│    Security     │  │
│  - Auth         │  │
└─────────────────┘  │
         │           │
         ▼           │
┌─────────────────┐  │
│   PowerSync     │  │
│  (Offline)      │  │
│                 │  │
│  - Local DB     │  │
│  - Sync Engine  │  │
│  - Conflict     │  │
│    Resolution   │  │
└─────────────────┘  │
         │           │
         ▼           │
┌─────────────────┐  │
│   Inngest       │  │
│  (Background    │  │
│   Jobs)         │  │
└─────────────────┘  │
```

---

## Database Setup

### Step 1: Run Migrations

Apply the database schema and RLS policies:

```sql
-- Run in Supabase SQL Editor or via migration
\i supabase/migrations/001_initial_schema.sql
\i supabase/migrations/002_rls_policies.sql
```

### Step 2: Configure RLS

Verify RLS is enabled on all tables:

```sql
-- Check RLS status
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('tenants', 'user_profiles', 'products', 'customers', 'orders');
```

Expected output: All tables should have `rowsecurity = true`

### Step 3: Create Test Data

```sql
-- Create a test tenant
INSERT INTO tenants (
  id, name_en, subdomain, plan, created_at, updated_at
) VALUES (
  'your-tenant-id-here',
  'Test Shop',
  'testshop',
  'free',
  NOW(),
  NOW()
);

-- Create test user
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at
) VALUES (
  gen_random_uuid(),
  'test@example.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW()
);

-- Link user to tenant
INSERT INTO user_profiles (
  id, tenant_id, email, full_name, role, created_at
) VALUES (
  'user-id-from-auth',
  'your-tenant-id-here',
  'test@example.com',
  'Test User',
  'admin',
  NOW()
);
```

---

## Authentication Setup

### Step 1: Configure Supabase

1. Go to Authentication > Settings in Supabase dashboard
2. Set Site URL: `https://yourdomain.com`
3. Add redirect URLs for production

### Step 2: Set Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### Step 3: Create Auth Helper

```typescript
// lib/auth.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export function getSupabaseClient() {
  return createClientComponentClient();
}

export async function getCurrentUser() {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentTenant() {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const tenantId = user.user_metadata?.tenant_id;
  if (!tenantId) return null;

  return tenantId;
}
```

---

## API Integration

### Step 1: Wrap App with Error Provider

```typescript
// app/layout.tsx
import { ErrorProvider } from '@/context/api-error-context';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ErrorProvider>
          {children}
        </ErrorProvider>
      </body>
    </html>
  );
}
```

### Step 2: Use the API Client

```typescript
// components/CustomerList.tsx
import { useApiError } from '@/context/api-error-context';
import { api } from '@/lib/api-client';
import { useQuery } from '@tanstack/react-query';

export function CustomerList() {
  const { handleError } = useApiError();

  const { data, isLoading, error } = useQuery({
    queryKey: ['customers', 'list'],
    queryFn: async () => {
      try {
        const result = await api.get<CustomersResponse>('/customers?page=1&limit=10');
        return result;
      } catch (error) {
        handleError(error, 'CustomerList.fetch');
        throw error;
      }
    },
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading customers</div>;

  return (
    <div>
      {data.customers.map((customer) => (
        <div key={customer.id}>{customer.name}</div>
      ))}
    </div>
  );
}
```

### Step 3: Use Optimistic Updates

```typescript
// components/CreateCustomer.tsx
import { useOptimisticMutation } from '@/hooks/optimistic-updates';
import { api } from '@/lib/api-client';
import { createCustomerSchema } from '@/lib/validations';

export function CreateCustomer() {
  const [formData, setFormData] = useState({});

  const createCustomer = useOptimisticMutation(
    async (data) => {
      // Validate input
      const validated = createCustomerSchema.parse(data);
      return await api.post<Customer>('/customers', validated);
    },
    {
      queryKey: ['customers', 'list'],
      optimisticUpdate: (oldList, newCustomer) => {
        return [...(oldList || []), newCustomer];
      },
      showToast: true,
      successMessage: 'Customer created successfully!',
      errorMessage: 'Failed to create customer',
    }
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await createCustomer.mutateAsync(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={createCustomer.isPending}>
        {createCustomer.isPending ? 'Creating...' : 'Create Customer'}
      </button>
    </form>
  );
}
```

---

## PowerSync Integration

### Step 1: Configure PowerSync

```typescript
// lib/powersync/client.ts
import { PowerSync } from '@powersync/core';
import { createPowerSyncDatabase } from '@powersync/web';

export const powerSync = new PowerSync({
  database: createPowerSyncDatabase({
    schema: `
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT,
        created_at TEXT,
        sync_status TEXT DEFAULT 'synced'
      );

      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        name TEXT NOT NULL,
        price REAL NOT NULL,
        quantity INTEGER NOT NULL,
        created_at TEXT,
        sync_status TEXT DEFAULT 'synced'
      );

      CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        tenant_id TEXT NOT NULL,
        customer_id TEXT,
        total REAL NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT,
        sync_status TEXT DEFAULT 'synced'
      );
    `,
  }),
  authentication: {
    getCredentials: async () => {
      const supabase = getSupabaseClient();
      const { data: { session } } = await supabase.auth.getSession();

      return {
        endpoint: process.env.NEXT_PUBLIC_POWERSYNC_URL!,
        token: session?.access_token!,
      };
    },
  },
});

// Initialize PowerSync
export async function initPowerSync() {
  await powerSync.connect();
}

// Sync data when online
export function setupSync() {
  powerSync.remote.sync();
}
```

### Step 2: Use PowerSync in Components

```typescript
// components/OfflineProducts.tsx
import { useQuery } from '@powersync/react';
import powersync from '@/lib/powersync/client';

export function OfflineProducts() {
  // Query from local PowerSync database
  const { data, isLoading } = useQuery(
    `
    SELECT * FROM products
    WHERE sync_status = 'synced'
    ORDER BY name
    `,
    []
  );

  return (
    <div>
      <h2>Products (Offline Ready)</h2>
      {isLoading && <div>Loading...</div>}
      {data?.map((product) => (
        <div key={product.id}>
          {product.name} - ${product.price}
        </div>
      ))}
    </div>
  );
}
```

---

## Error Handling

### Using the Error Context

```typescript
// components/SensitiveComponent.tsx
import { useApiError } from '@/context/api-error-context';
import { api } from '@/lib/api-client';

export function SensitiveComponent() {
  const { handleError, isAuthError, isValidationError } = useApiError();

  const fetchData = async () => {
    try {
      const data = await api.get('/sensitive-data');
      return data;
    } catch (error) {
      handleError(error, 'SensitiveComponent.fetchData');

      if (isAuthError(error)) {
        // Redirect to login
        window.location.href = '/login';
      }

      if (isValidationError(error)) {
        // Handle form validation errors
        // Already shown via toast
      }
    }
  };

  // Component JSX
  return <button onClick={fetchData}>Fetch Data</button>;
}
```

### Form Error Handling

```typescript
// components/CustomerForm.tsx
import { useFormErrorHandler } from '@/context/api-error-context';

export function CustomerForm() {
  const { fieldErrors, handleFormError, clearErrors } = useFormErrorHandler();
  const [formData, setFormData] = useState({});

  const onSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post('/customers', formData);
      clearErrors();
      toast.success('Customer created!');
    } catch (error) {
      const errors = handleFormError(error);
      // Errors automatically shown via fieldErrors state
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <input
        name="name"
        placeholder="Name"
        error={fieldErrors.name}
      />
      {fieldErrors.name && <span className="error">{fieldErrors.name}</span>}

      <input
        name="email"
        placeholder="Email"
        error={fieldErrors.email}
      />
      {fieldErrors.email && <span className="error">{fieldErrors.email}</span>}

      {fieldErrors._form && <div className="error">{fieldErrors._form}</div>}

      <button type="submit">Create</button>
    </form>
  );
}
```

---

## Rate Limiting

### Apply Rate Limiting to API Routes

```typescript
// app/api/customers/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { rateLimiters, createRateLimitMiddleware } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  // Check rate limit
  const rateLimitMiddleware = createRateLimitMiddleware(rateLimiters.general);
  const rateLimitResponse = await rateLimitMiddleware(request);

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Continue with API logic
  const data = await fetchCustomers();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  // Stricter rate limit for mutations
  const rateLimitMiddleware = createRateLimitMiddleware(rateLimiters.strict);
  const rateLimitResponse = await rateLimitMiddleware(request);

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Continue with API logic
  const data = await createCustomer();
  return NextResponse.json(data);
}
```

### Custom Rate Limiter

```typescript
// Create custom rate limiter
import { RateLimiter } from '@/lib/rate-limit';

const customLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 requests per minute
  keyGenerator: (request) => {
    // Custom key based on user ID or IP
    return request.headers.get('x-user-id') || 'anonymous';
  },
});

export async function GET(request: NextRequest) {
  const result = await customLimiter.check(request);

  if (!result.success) {
    return new Response(
      JSON.stringify({
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Custom limit exceeded',
        },
      }),
      { status: 429 }
    );
  }

  // Continue
}
```

---

## Testing

### Run the Test Suite

```typescript
// test/api.test.ts
import { runAllTests } from '@/lib/testing/api-test-utils';

describe('API Integration', () => {
  it('should pass all API tests', async () => {
    await runAllTests({
      supabaseUrl: process.env.SUPABASE_URL!,
      supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY!,
      tenantId: 'your-tenant-id',
      userEmail: 'test@example.com',
      userPassword: 'testpassword123',
    });
  }, 60000); // 60 second timeout
});
```

### Manual API Testing

```bash
# Test health check
curl http://localhost:3000/api/health

# Test customers endpoint (with auth)
curl -H "Authorization: Bearer YOUR_TOKEN" \
     http://localhost:3000/api/TENANT_ID/customers

# Test create customer
curl -X POST \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"name":"Test","phone":"123","email":"test@example.com"}' \
     http://localhost:3000/api/TENANT_ID/customers
```

---

## Monitoring & Health Checks

### Health Check Endpoints

```bash
# Full health check
GET /api/health

# Readiness probe (for Kubernetes)
GET /api/health/ready

# Liveness probe (for Kubernetes)
GET /api/health/live
```

### Response Example

```json
{
  "status": "healthy",
  "timestamp": "2025-11-27T10:00:00Z",
  "version": "1.0.0",
  "uptime": 3600000,
  "checks": [
    {
      "name": "database",
      "status": "healthy",
      "responseTime": 45,
      "details": { "connection": "active" }
    },
    {
      "name": "api",
      "status": "healthy",
      "responseTime": 12,
      "details": { "status": "active" }
    },
    {
      "name": "memory",
      "status": "healthy",
      "responseTime": 5,
      "details": { "usage": "45.2%" }
    }
  ],
  "metrics": {
    "totalRequests": 1000,
    "successfulRequests": 980,
    "failedRequests": 20,
    "retriedRequests": 5
  }
}
```

### Monitoring Setup

```typescript
// Monitor API metrics
import { getMetrics, getErrorRate, getAverageResponseTime } from '@/lib/api-interceptors';

function checkAPIMetrics() {
  const metrics = getMetrics();
  const errorRate = getErrorRate();
  const avgResponseTime = getAverageResponseTime();

  console.log('Total requests:', metrics.total);
  console.log('Error rate:', errorRate.toFixed(2) + '%');
  console.log('Avg response time:', avgResponseTime.toFixed(2) + 'ms');

  // Send to monitoring service
  sendToMonitoring({
    errorRate,
    responseTime: avgResponseTime,
    totalRequests: metrics.total,
  });
}
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] Database migrations applied
- [ ] RLS policies verified
- [ ] Environment variables configured
- [ ] Health checks responding
- [ ] Rate limiting configured
- [ ] Error tracking enabled (Sentry)
- [ ] Monitoring configured
- [ ] Tests passing
- [ ] Auth redirects configured
- [ ] SSL certificates installed

### Environment Variables

```bash
# Production environment variables
NODE_ENV=production
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_POWERSYNC_URL=https://your-instance.powersync.co
POWERSYNC_API_KEY=your_powersync_key
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

### Database

```bash
# Run migrations
psql "postgresql://..." -f supabase/migrations/001_initial_schema.sql
psql "postgresql://..." -f supabase/migrations/002_rls_policies.sql

# Verify RLS
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
```

### Security

- [ ] RLS enabled on all tables
- [ ] Service role key secured
- [ ] CORS configured
- [ ] Helmet headers set
- [ ] Rate limiting active
- [ ] Input validation enabled
- [ ] Auth tokens validated
- [ ] Tenant isolation verified

### Performance

- [ ] Database indexes created
- [ ] API response times < 200ms
- [ ] Query optimization applied
- [ ] CDN configured
- [ ] Image optimization enabled
- [ ] Bundle analyzed
- [ ] Gzip compression enabled

### Monitoring

- [ ] Health check endpoint configured
- [ ] Error tracking (Sentry) configured
- [ ] Performance monitoring (New Relic/DataDog) configured
- [ ] Alerts configured for:
  - [ ] High error rate (>5%)
  - [ ] Slow response time (>1s)
  - [ ] Database connection issues
  - [ ] Rate limit exceeded

---

## Troubleshooting

### Common Issues

**Issue: Authentication errors**
```typescript
// Check token is valid
const { data: { session } } = await supabase.auth.getSession();
if (!session?.access_token) {
  // Redirect to login
  router.push('/login');
}
```

**Issue: Rate limit exceeded**
```typescript
// Implement retry with backoff
async function fetchWithRetry(url, options, maxRetries = 3) {
  let lastError;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fetch(url, options);
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    }
  }

  throw lastError;
}
```

**Issue: RLS blocking requests**
```sql
-- Check user has correct tenant_id in metadata
SELECT auth.jwt() -> 'user_metadata' -> 'tenant_id';

-- Verify RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'products';
```

**Issue: PowerSync not syncing**
```typescript
// Check sync status
const status = await powerSync.getSyncStatus();
console.log('Sync status:', status);

// Manually trigger sync
await powerSync.remote.sync();
```

---

## Best Practices

1. **Always use the error context** - Don't forget to wrap API calls with error handlers
2. **Use optimistic updates** - For better UX, especially on mutations
3. **Validate inputs** - Always validate with Zod before sending to API
4. **Monitor health** - Check /api/health endpoint regularly
5. **Test thoroughly** - Use the test suite before deployment
6. **Secure secrets** - Never expose service role key
7. **Rate limit appropriately** - Prevent abuse but allow normal use
8. **Log errors** - Use error tracking (Sentry) for production
9. **Monitor metrics** - Track error rates and response times
10. **Keep dependencies updated** - Regular security updates

---

## Support

For issues or questions:

1. Check the API improvements guide: `/API_IMPROVEMENTS_GUIDE.md`
2. Review error logs: `GET /api/health`
3. Check monitoring dashboards
4. Run the test suite
5. Review this integration guide

---

## Next Steps

After integration:

1. **Customize the API** - Add business-specific endpoints
2. **Add more tests** - Create comprehensive test coverage
3. **Set up CI/CD** - Automate testing and deployment
4. **Configure monitoring** - Set up alerts and dashboards
5. **Optimize performance** - Profile and optimize slow queries
6. **Document APIs** - Generate OpenAPI/Swagger docs

Happy building! 🚀
