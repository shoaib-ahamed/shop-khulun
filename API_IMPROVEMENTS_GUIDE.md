# API Integration Improvements Guide

This guide documents the improvements made to the API integration, including error handling, retry logic, optimistic updates, and more.

## Table of Contents

- [Overview](#overview)
- [New Features](#new-features)
- [Usage Examples](#usage-examples)
- [Migration Guide](#migration-guide)

---

## Overview

The API integration has been significantly enhanced with the following improvements:

1. **Structured Error Handling** - Comprehensive error types and handling
2. **Retry Logic** - Exponential backoff with jitter
3. **Authentication** - Re-enabled with proper validation
4. **API Interceptors** - Logging, metrics, and analytics
5. **Optimistic Updates** - Better UX with rollback on error
6. **Request Deduplication** - Prevent duplicate concurrent requests
7. **Centralized Error Handling** - React context for error management

---

## New Features

### 1. Structured Error Handling

**Location**: `/lib/api-errors.ts`

Provides structured error types with detailed information:

```typescript
interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  path?: string;
  requestId?: string;
}
```

**Error Codes**:
- `AUTH_001` - Unauthorized
- `AUTH_002` - Forbidden
- `VAL_001` - Validation Error
- `NET_001` - Network Error
- `SRV_001` - Internal Server Error
- And more...

### 2. Retry Logic with Exponential Backoff

**Location**: `/lib/api-client.ts`

Automatically retries failed requests:
- Max retries: 3 (configurable)
- Exponential backoff with jitter
- Only retries retryable errors
- Request timeout: 30s

### 3. Authentication

**Location**: `/app/api/[tenant]/customers/route.ts`, `/app/api/[tenant]/products/route.ts`

Re-enabled authentication with:
- JWT token validation
- Tenant verification
- Structured error responses

### 4. API Interceptors

**Location**: `/lib/api-interceptors.ts`

Automatic:
- Request/response logging
- Metrics collection
- Error tracking
- Performance monitoring

### 5. Optimistic Updates

**Location**: `/hooks/optimistic-updates.ts`

Multiple hooks for optimistic updates:
- `useOptimisticMutation` - Generic optimistic updates
- `useOptimisticListMutation` - List operations
- `useOptimisticItemMutation` - Item updates
- `useOptimisticDeleteMutation` - Delete operations

### 6. Request Deduplication

**Location**: `/lib/api-client.ts`

Prevents duplicate concurrent requests by caching active requests.

### 7. Centralized Error Handling

**Location**: `/context/api-error-context.tsx`

React context providing:
- Global error state
- Error type detection
- Toast notifications
- Error boundary
- Form error handling

---

## Usage Examples

### Using the API Client

```typescript
import { api } from '@/lib/api-client';

// GET request
const customers = await api.get<CustomersResponse>('/customers?page=1&limit=10');

// POST request
const newCustomer = await api.post<Customer>('/customers', {
  name: 'John Doe',
  phone: '1234567890',
  email: 'john@example.com'
});

// With custom tenant ID
const products = await api.get<ProductsResponse>('/products', {
  tenantId: 'custom-tenant-id'
});

// Skip deduplication
const uniqueRequest = await api.get<SomeData>('/some-endpoint', {
  skipDeduplication: true
});
```

### Using Structured Errors

```typescript
import { createApiError, ErrorCode, isApiError } from '@/lib/api-errors';

try {
  const data = await api.get('/data');
} catch (error) {
  if (isApiError(error)) {
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    console.error('Error path:', error.path);
    console.error('Error details:', error.details);
  }
}
```

### Using Optimistic Updates

```typescript
import { useOptimisticMutation } from '@/hooks/optimistic-updates';

// Example: Create customer with optimistic update
const createCustomerMutation = useOptimisticMutation(
  async (customerData) => {
    return await api.post<Customer>('/customers', customerData);
  },
  {
    queryKey: ['customers', 'list'],
    optimisticUpdate: (oldList = [], newCustomer) => {
      return [...oldList, { ...newCustomer, id: 'temp-id' }];
    },
    showToast: true,
    successMessage: 'Customer created successfully!',
    errorMessage: 'Failed to create customer',
  }
);

// In component
const handleCreate = async (data) => {
  await createCustomerMutation.mutateAsync(data);
};
```

### Using Error Context

```typescript
import { useApiError } from '@/context/api-error-context';

function MyComponent() {
  const { handleError, isAuthError, isValidationError } = useApiError();

  const fetchData = async () => {
    try {
      const data = await api.get('/data');
      return data;
    } catch (error) {
      handleError(error, 'MyComponent.fetchData');

      if (isAuthError(error)) {
        // Handle auth error (e.g., redirect to login)
        router.push('/login');
      }

      if (isValidationError(error)) {
        // Handle validation error
        // Error is automatically displayed via toast
      }
    }
  };

  return (
    <button onClick={fetchData}>
      Fetch Data
    </button>
  );
}
```

### Using Form Error Handler

```typescript
import { useFormErrorHandler } from '@/context/api-error-context';

function CustomerForm() {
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
      // errors contains field-specific errors
      // Automatically displayed via fieldErrors state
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
        name="phone"
        placeholder="Phone"
        error={fieldErrors.phone}
      />
      {fieldErrors.phone && <span className="error">{fieldErrors.phone}</span>}

      {fieldErrors._form && <div className="error">{fieldErrors._form}</div>}

      <button type="submit">Create</button>
    </form>
  );
}
```

### Adding Request Interceptors

```typescript
import { addRequestInterceptor } from '@/lib/api-client';

addRequestInterceptor((config) => {
  // Add custom header
  config.headers = {
    ...config.headers,
    'X-Custom-Header': 'value',
  };

  // Add correlation ID
  config.requestId = generateCorrelationId();

  return config;
});
```

### Adding Response Interceptors

```typescript
import { addResponseInterceptor } from '@/lib/api-client';

addResponseInterceptor((response, data) => {
  // Transform response
  if (response.headers.get('X-Total-Count')) {
    data.totalCount = parseInt(response.headers.get('X-Total-Count')!);
  }

  return data;
});
```

### Adding Error Interceptors

```typescript
import { addErrorInterceptor } from '@/lib/api-client';

addErrorInterceptor(async (error, config) => {
  // Log error to analytics
  if (error.code === ErrorCode.RATE_LIMIT_EXCEEDED) {
    // Track rate limit events
    analytics.track('rate_limit_exceeded', {
      endpoint: config.url,
    });
  }

  return error;
});
```

### Getting API Metrics

```typescript
import { getMetrics, getErrorRate, getAverageResponseTime } from '@/lib/api-interceptors';

// Get all metrics
const metrics = getMetrics();

// Get error rate
const errorRate = getErrorRate();

// Get average response time
const avgResponseTime = getAverageResponseTime();

// Get slow requests
const slowRequests = getSlowRequests(1000); // requests slower than 1s

// Get top errors
const topErrors = getTopErrors(10); // top 10 errors
```

---

## Migration Guide

### Existing Code

**Before**:
```typescript
// Old API client
export async function apiClient<T>(
  endpoint: string,
  options?: RequestInit & { tenantId?: string }
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `API Error: ${response.status}`);
  }

  return response.json();
}
```

**After**:
```typescript
// New API client - just use the `api` object
import { api } from '@/lib/api-client';

const data = await api.get<T>('/endpoint');
```

### Error Handling

**Before**:
```typescript
try {
  const data = await api.get('/data');
} catch (error) {
  console.error('Error:', error);
  toast.error('Something went wrong');
}
```

**After**:
```typescript
import { useApiError } from '@/context/api-error-context';

function MyComponent() {
  const { handleError } = useApiError();

  try {
    const data = await api.get('/data');
  } catch (error) {
    // Automatic handling:
    // - Error is logged
    // - Toast notification shown
    // - Error state updated
    handleError(error, 'MyComponent');
  }
}
```

### Mutations

**Before**:
```typescript
import { useMutation } from '@tanstack/react-query';

const mutation = useMutation({
  mutationFn: async (data) => {
    return await api.post('/customers', data);
  },
  onSuccess: () => {
    toast.success('Created!');
    queryClient.invalidateQueries({ queryKey: ['customers'] });
  },
  onError: (error) => {
    toast.error('Failed to create');
  },
});
```

**After**:
```typescript
import { useOptimisticMutation } from '@/hooks/optimistic-updates';

const mutation = useOptimisticMutation(
  async (data) => await api.post('/customers', data),
  {
    queryKey: ['customers'],
    optimisticUpdate: (oldList, newCustomer) => [...oldList, newCustomer],
    showToast: true,
    successMessage: 'Customer created!',
  }
);
```

---

## Configuration

### API Client Configuration

```typescript
// In /lib/api-client.ts
const config = {
  maxRetries: 3,        // Max retry attempts
  retryDelay: 1000,     // Base delay in ms
  timeout: 30000,       // Request timeout in ms
};
```

### Request Interceptors

Add interceptors during app initialization:

```typescript
// In app/layout.tsx or providers
import '@/lib/api-interceptors';
```

---

## Benefits

1. **Better Error Handling** - Structured errors with detailed information
2. **Improved Reliability** - Automatic retries with exponential backoff
3. **Better UX** - Optimistic updates with instant feedback
4. **Security** - Proper authentication and tenant isolation
5. **Performance** - Request deduplication reduces unnecessary API calls
6. **Monitoring** - Built-in metrics and logging
7. **Developer Experience** - Type-safe errors and helpful utilities

---

## Best Practices

1. **Always use error handlers** - Don't forget to wrap API calls with error handlers
2. **Use optimistic updates** - For better UX, use optimistic updates for mutations
3. **Handle authentication** - Check `isAuthError` to handle login redirects
4. **Monitor metrics** - Use `getMetrics()` to monitor API performance
5. **Validate data** - Always validate input before sending to API
6. **Use proper error codes** - Use the provided error codes for consistency

---

## Testing

```typescript
// Example test
import { createApiError, ErrorCode } from '@/lib/api-errors';

describe('API Error Handling', () => {
  it('should create structured error', () => {
    const error = createApiError(
      ErrorCode.VALIDATION_ERROR,
      'Invalid input',
      { field: 'email' },
      '/api/customers'
    );

    expect(error.code).toBe(ErrorCode.VALIDATION_ERROR);
    expect(error.message).toBe('Invalid input');
    expect(error.details.field).toBe('email');
  });
});
```

---

## Troubleshooting

### Error: "Authentication required"

Make sure you're passing the auth token:
```typescript
// The API client automatically gets the token from Supabase
// Just make sure the user is logged in
const { data: { session } } = await supabase.auth.getSession();
```

### Error: "Tenant mismatch"

Check that the user's tenant_id matches the API path:
```typescript
const user = await supabase.auth.getUser();
const userTenant = user.user_metadata?.tenant_id;

// Make sure this matches the tenant in the API URL
const url = `/api/${tenantId}/customers`;
```

### High error rate

Check the metrics:
```typescript
const metrics = getMetrics();
const errorRate = getErrorRate();

console.log('Error rate:', errorRate);
console.log('Top errors:', getTopErrors());
```

### Slow requests

Find slow requests:
```typescript
const slowRequests = getSlowRequests(1000); // > 1 second
console.log('Slow requests:', slowRequests);
```

---

## Support

For questions or issues, please refer to:
- Error types: `/lib/api-errors.ts`
- API client: `/lib/api-client.ts`
- Optimistic updates: `/hooks/optimistic-updates.ts`
- Error context: `/context/api-error-context.tsx`
- Interceptors: `/lib/api-interceptors.ts`
