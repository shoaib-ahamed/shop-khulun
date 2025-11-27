// =====================================================
// API INTERCEPTORS
// Logging, metrics, and analytics interceptors
// =====================================================

import { ApiError } from './api-errors';
import { addRequestInterceptor, addResponseInterceptor, addErrorInterceptor } from './api-client';

interface RequestLog {
  requestId: string;
  method: string;
  url: string;
  timestamp: number;
  userId?: string;
  tenantId?: string;
}

interface ResponseLog {
  requestId: string;
  method: string;
  url: string;
  status: number;
  duration: number;
  timestamp: number;
}

interface ErrorLog {
  requestId: string;
  method: string;
  url: string;
  error: ApiError;
  duration: number;
  timestamp: number;
}

// In-memory metrics (in production, send to analytics service)
const metrics = {
  requests: [] as RequestLog[],
  responses: [] as ResponseLog[],
  errors: [] as ErrorLog[],
  startTime: Date.now(),
};

// =====================================================
// LOGGING INTERCEPTOR
// =====================================================

addRequestInterceptor((config) => {
  const requestLog: RequestLog = {
    requestId: config.requestId || 'unknown',
    method: config.method || 'GET',
    url: config.url,
    timestamp: Date.now(),
    // TODO: Get from auth context
    // userId: getCurrentUserId(),
    // tenantId: config.tenantId,
  };

  metrics.requests.push(requestLog);

  // Keep only last 100 requests in memory
  if (metrics.requests.length > 100) {
    metrics.requests.shift();
  }

  return config;
});

addResponseInterceptor((response, data) => {
  const requestId = response.headers.get('x-request-id') || 'unknown';

  const responseLog: ResponseLog = {
    requestId,
    method: response.method || 'GET',
    url: response.url,
    status: response.status,
    duration: Date.now() - (metrics.startTime || Date.now()),
    timestamp: Date.now(),
  };

  metrics.responses.push(responseLog);

  // Keep only last 100 responses in memory
  if (metrics.responses.length > 100) {
    metrics.responses.shift();
  }

  return data;
});

addErrorInterceptor(async (error: ApiError, config) => {
  const errorLog: ErrorLog = {
    requestId: config.requestId || 'unknown',
    method: config.method || 'GET',
    url: config.url,
    error,
    duration: Date.now() - (metrics.startTime || Date.now()),
    timestamp: Date.now(),
  };

  metrics.errors.push(errorLog);

  // Keep only last 100 errors in memory
  if (metrics.errors.length > 100) {
    metrics.errors.shift();
  }

  return error;
});

// =====================================================
// METRICS EXPORTS
// =====================================================

export function getMetrics() {
  return {
    totalRequests: metrics.requests.length,
    totalResponses: metrics.responses.length,
    totalErrors: metrics.errors.length,
    requests: metrics.requests,
    responses: metrics.responses,
    errors: metrics.errors,
    uptime: Date.now() - metrics.startTime,
  };
}

export function getErrorRate(): number {
  if (metrics.responses.length === 0) return 0;
  return (metrics.errors.length / metrics.responses.length) * 100;
}

export function getAverageResponseTime(): number {
  if (metrics.responses.length === 0) return 0;

  const totalDuration = metrics.responses.reduce(
    (sum, response) => sum + response.duration,
    0
  );

  return totalDuration / metrics.responses.length;
}

export function getSlowRequests(thresholdMs: number = 1000) {
  return metrics.responses.filter((response) => response.duration > thresholdMs);
}

export function getTopErrors(limit: number = 10) {
  const errorCounts: Record<string, number> = {};

  metrics.errors.forEach((errorLog) => {
    const key = `${errorLog.error.code}: ${errorLog.error.message}`;
    errorCounts[key] = (errorCounts[key] || 0) + 1;
  });

  return Object.entries(errorCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([error, count]) => ({ error, count }));
}

export function clearMetrics() {
  metrics.requests.length = 0;
  metrics.responses.length = 0;
  metrics.errors.length = 0;
  metrics.startTime = Date.now();
}

// =====================================================
// ANALYTICS HELPERS
// =====================================================

export function logApiCall(
  event: string,
  properties?: Record<string, any>
) {
  // In production, send to analytics service (Segment, Mixpanel, etc.)
  console.log(`[Analytics] ${event}`, properties);

  // Example: Send to analytics service
  // analytics.track(event, properties);
}

export function logApiError(
  error: ApiError,
  context?: Record<string, any>
) {
  const properties = {
    errorCode: error.code,
    errorMessage: error.message,
    path: error.path,
    timestamp: error.timestamp,
    ...context,
  };

  logApiCall('api_error', properties);
}

export function logApiPerformance(
  method: string,
  url: string,
  duration: number,
  status: number
) {
  const properties = {
    method,
    url,
    duration,
    status,
  };

  logApiCall('api_performance', properties);
}

// =====================================================
// DEBOUNCED ANALYTICS (FOR HIGH-VOLUME ENVIRONMENTS)
// =====================================================

class DebouncedAnalytics {
  private buffer: any[] = [];
  private timeoutId: NodeJS.Timeout | null = null;
  private readonly flushInterval = 5000; // 5 seconds

  push(event: string, properties?: Record<string, any>) {
    this.buffer.push({ event, properties, timestamp: Date.now() });

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(() => {
      this.flush();
    }, this.flushInterval);
  }

  flush() {
    if (this.buffer.length === 0) return;

    // In production, send to analytics service
    console.log(`[Analytics] Batch of ${this.buffer.length} events:`, this.buffer);

    this.buffer = [];

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }
}

export const debouncedAnalytics = new DebouncedAnalytics();
