// =====================================================
// API CLIENT UTILITY
// Enhanced with retry logic, error handling, and interceptors
// =====================================================

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import {
  ApiError,
  ApiResponse,
  parseApiError,
  isRetryableError,
  isNetworkError,
  ErrorCode,
  createApiError,
} from './api-errors';

const supabase = createClientComponentClient();

// =====================================================
// CONFIGURATION
// =====================================================

const config = {
  maxRetries: 3,
  retryDelay: 1000, // Base delay in ms
  timeout: 30000, // Request timeout in ms
};

// Request deduplication cache
const requestCache = new Map<string, Promise<any>>();

// Request metrics
const requestMetrics = {
  total: 0,
  successful: 0,
  failed: 0,
  retried: 0,
};

// Interceptors
type RequestInterceptor = (config: RequestConfig) => RequestConfig | Promise<RequestConfig>;
type ResponseInterceptor = (
  response: Response,
  data: any
) => any | Promise<any>;
type ErrorInterceptor = (error: ApiError, config: RequestConfig) => Promise<ApiError> | ApiError;

const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];
const errorInterceptors: ErrorInterceptor[] = [];

interface RequestConfig extends RequestInit {
  tenantId?: string;
  timeout?: number;
  retryCount?: number;
  requestId?: string;
}

// =====================================================
// UTILITY FUNCTIONS
// =====================================================

// Get current tenant ID from context or auth
export function getTenantId(): string {
  // TODO: Get from auth context or user metadata
  return 'bc80d145-6418-4503-8630-70b3c9a6a1db';
}

// Get auth token from Supabase
async function getAuthToken(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || '';
}

// Generate unique request ID
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Calculate exponential backoff delay
function getRetryDelay(attempt: number): number {
  // Exponential backoff: baseDelay * 2^(attempt - 1) with jitter
  const baseDelay = config.retryDelay;
  const exponentialDelay = baseDelay * Math.pow(2, attempt - 1);
  const jitter = Math.random() * 0.3 * exponentialDelay;
  return exponentialDelay + jitter;
}

// Sleep for given ms
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Apply request interceptors
async function applyRequestInterceptors(config: RequestConfig): Promise<RequestConfig> {
  let processedConfig = config;

  for (const interceptor of requestInterceptors) {
    processedConfig = await interceptor(processedConfig) || processedConfig;
  }

  return processedConfig;
}

// Apply response interceptors
async function applyResponseInterceptors(response: Response, data: any): Promise<any> {
  let processedData = data;

  for (const interceptor of responseInterceptors) {
    processedData = await interceptor(response, processedData) || processedData;
  }

  return processedData;
}

// Apply error interceptors
async function applyErrorInterceptors(error: ApiError, config: RequestConfig): Promise<ApiError> {
  let processedError = error;

  for (const interceptor of errorInterceptors) {
    processedError = await interceptor(processedError, config) || processedError;
  }

  return processedError;
}

// =====================================================
// REQUEST DEDUPLICATION
// =====================================================

function getCacheKey(config: RequestConfig & { url: string; method: string }): string {
  return `${config.method}:${config.url}:${JSON.stringify(config.body || {})}`;
}

async function executeWithDeduplication<T>(
  config: RequestConfig & { url: string; method: string }
): Promise<T> {
  const cacheKey = getCacheKey(config);

  // Check if request is already in progress
  if (requestCache.has(cacheKey)) {
    console.log(`[API] Deduplicating request: ${config.method} ${config.url}`);
    return requestCache.get(cacheKey);
  }

  // Execute request and cache the promise
  const promise = executeRequest<T>(config);
  requestCache.set(cacheKey, promise);

  try {
    const result = await promise;
    requestCache.delete(cacheKey);
    return result;
  } catch (error) {
    requestCache.delete(cacheKey);
    throw error;
  }
}

// =====================================================
// CORE REQUEST FUNCTION
// =====================================================

async function executeRequest<T>(config: RequestConfig & { url: string; method: string }): Promise<T> {
  const {
    url,
    method,
    tenantId,
    timeout = config.timeout,
    retryCount = 0,
    requestId = generateRequestId(),
    headers = {},
    ...rest
  } = config;

  // Apply request interceptors
  const processedConfig = await applyRequestInterceptors({
    ...rest,
    url,
    method,
    headers,
    tenantId,
    timeout,
    retryCount,
    requestId,
  });

  const finalUrl = processedConfig.url;
  const finalHeaders = {
    ...processedConfig.headers,
  };

  // Add auth token if available
  if (method !== 'GET') {
    const token = await getAuthToken();
    if (token) {
      finalHeaders['Authorization'] = `Bearer ${token}`;
    }
  }

  requestMetrics.total++;

  // Log request
  console.log(`[API ${requestId}] ${method} ${finalUrl}`);

  // Create abort controller for timeout
  const abortController = new AbortController();
  const timeoutId = setTimeout(() => abortController.abort(), processedConfig.timeout);

  try {
    const response = await fetch(finalUrl, {
      ...processedConfig,
      headers: {
        'Content-Type': 'application/json',
        ...finalHeaders,
      },
      signal: abortController.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json().catch(() => ({}));

    if (response.ok) {
      requestMetrics.successful++;

      // Apply response interceptors
      const processedData = await applyResponseInterceptors(response, data);

      console.log(`[API ${requestId}] Success: ${method} ${finalUrl}`);
      return processedData;
    }

    // Parse error
    const error = parseApiError(data, response.status, url);

    // Apply error interceptors
    const processedError = await applyErrorInterceptors(error, processedConfig);

    // Check if retryable
    const isRetryable = isRetryableError(processedError) && retryCount < config.maxRetries;

    if (isRetryable) {
      requestMetrics.retried++;
      requestMetrics.failed++;

      const delay = getRetryDelay(retryCount + 1);
      console.warn(
        `[API ${requestId}] Retry ${retryCount + 1}/${config.maxRetries} after ${delay}ms: ${processedError.message}`
      );

      await sleep(delay);

      return executeRequest<T>({
        ...processedConfig,
        retryCount: retryCount + 1,
      });
    }

    requestMetrics.failed++;
    console.error(`[API ${requestId}] Error: ${processedError.code} ${processedError.message}`);
    throw processedError;
  } catch (error: any) {
    clearTimeout(timeoutId);

    // Network or timeout error
    if (error.name === 'AbortError') {
      const apiError = createApiError(
        ErrorCode.TIMEOUT_ERROR,
        'Request timeout',
        { timeout },
        url
      );

      const isRetryable = retryCount < config.maxRetries;

      if (isRetryable) {
        requestMetrics.retried++;
        requestMetrics.failed++;

        const delay = getRetryDelay(retryCount + 1);
        console.warn(
          `[API ${requestId}] Timeout retry ${retryCount + 1}/${config.maxRetries} after ${delay}ms`
        );

        await sleep(delay);

        return executeRequest<T>({
          ...processedConfig,
          retryCount: retryCount + 1,
        });
      }

      throw apiError;
    }

    const apiError = parseApiError(error, 0, url);

    if (isNetworkError(error)) {
      const processedError = await applyErrorInterceptors(apiError, processedConfig);

      const isRetryable = retryCount < config.maxRetries;

      if (isRetryable) {
        requestMetrics.retried++;
        requestMetrics.failed++;

        const delay = getRetryDelay(retryCount + 1);
        console.warn(
          `[API ${requestId}] Network error retry ${retryCount + 1}/${config.maxRetries} after ${delay}ms`
        );

        await sleep(delay);

        return executeRequest<T>({
          ...processedConfig,
          retryCount: retryCount + 1,
        });
      }
    }

    throw apiError;
  }
}

// =====================================================
// PUBLIC API
// =====================================================

/**
 * Generic API client with authentication, retry logic, and error handling
 */
async function apiClient<T>(
  endpoint: string,
  options?: RequestInit & { tenantId?: string; skipDeduplication?: boolean }
): Promise<T> {
  const token = await getAuthToken();
  const tenant = options?.tenantId || getTenantId();

  const url = `/api/${tenant}${endpoint}`;

  const config: RequestConfig & { url: string; method: string } = {
    url,
    method: options?.method || 'GET',
    ...options,
  };

  // Skip deduplication if explicitly requested
  if (options?.skipDeduplication) {
    return executeRequest<T>(config);
  }

  // Use deduplication
  return executeWithDeduplication<T>(config);
}

// Add request interceptor
export function addRequestInterceptor(interceptor: RequestInterceptor): void {
  requestInterceptors.push(interceptor);
}

// Add response interceptor
export function addResponseInterceptor(interceptor: ResponseInterceptor): void {
  responseInterceptors.push(interceptor);
}

// Add error interceptor
export function addErrorInterceptor(interceptor: ErrorInterceptor): void {
  errorInterceptors.push(interceptor);
}

// Get request metrics
export function getRequestMetrics() {
  return { ...requestMetrics };
}

// Reset request metrics
export function resetRequestMetrics(): void {
  requestMetrics.total = 0;
  requestMetrics.successful = 0;
  requestMetrics.failed = 0;
  requestMetrics.retried = 0;
}

// Clear request cache
export function clearRequestCache(): void {
  requestCache.clear();
}

// Specialized API methods
export const api = {
  // GET request
  get: <T>(endpoint: string, options?: { tenantId?: string; skipDeduplication?: boolean }) =>
    apiClient<T>(endpoint, { method: 'GET', ...options }),

  // POST request
  post: <T>(
    endpoint: string,
    data: unknown,
    options?: { tenantId?: string; skipDeduplication?: boolean }
  ) =>
    apiClient<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      ...options,
    }),

  // PUT request
  put: <T>(
    endpoint: string,
    data: unknown,
    options?: { tenantId?: string; skipDeduplication?: boolean }
  ) =>
    apiClient<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      ...options,
    }),

  // PATCH request
  patch: <T>(
    endpoint: string,
    data: unknown,
    options?: { tenantId?: string; skipDeduplication?: boolean }
  ) =>
    apiClient<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      ...options,
    }),

  // DELETE request
  delete: <T>(endpoint: string, options?: { tenantId?: string; skipDeduplication?: boolean }) =>
    apiClient<T>(endpoint, { method: 'DELETE', ...options }),
};
