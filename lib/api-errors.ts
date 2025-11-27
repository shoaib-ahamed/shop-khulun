// =====================================================
// API ERROR TYPES
// Structured error handling for API responses
// =====================================================

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
  path?: string;
  requestId?: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

// Error codes enum
export enum ErrorCode {
  // Authentication/Authorization
  UNAUTHORIZED = 'AUTH_001',
  FORBIDDEN = 'AUTH_002',
  TOKEN_EXPIRED = 'AUTH_003',
  INVALID_TOKEN = 'AUTH_004',

  // Validation
  VALIDATION_ERROR = 'VAL_001',
  MISSING_REQUIRED_FIELD = 'VAL_002',
  INVALID_FORMAT = 'VAL_003',

  // Resource errors
  NOT_FOUND = 'RES_001',
  ALREADY_EXISTS = 'RES_002',
  CONFLICT = 'RES_003',

  // Server errors
  INTERNAL_ERROR = 'SRV_001',
  DATABASE_ERROR = 'SRV_002',
  EXTERNAL_SERVICE_ERROR = 'SRV_003',

  // Network errors
  NETWORK_ERROR = 'NET_001',
  TIMEOUT_ERROR = 'NET_002',
  CONNECTION_ERROR = 'NET_003',

  // Rate limiting
  RATE_LIMIT_EXCEEDED = 'RL_001',
  QUOTA_EXCEEDED = 'RL_002',

  // Business logic errors
  INSUFFICIENT_STOCK = 'BIZ_001',
  INVALID_OPERATION = 'BIZ_002',
  TENANT_SUSPENDED = 'BIZ_003',
}

// HTTP status code mapping
export const ERROR_CODE_MAP: Record<number, ErrorCode> = {
  400: ErrorCode.VALIDATION_ERROR,
  401: ErrorCode.UNAUTHORIZED,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
  409: ErrorCode.CONFLICT,
  422: ErrorCode.VALIDATION_ERROR,
  429: ErrorCode.RATE_LIMIT_EXCEEDED,
  500: ErrorCode.INTERNAL_ERROR,
  502: ErrorCode.EXTERNAL_SERVICE_ERROR,
  503: ErrorCode.EXTERNAL_SERVICE_ERROR,
  504: ErrorCode.TIMEOUT_ERROR,
};

// Create structured error
export function createApiError(
  code: ErrorCode | string,
  message: string,
  details?: any,
  path?: string
): ApiError {
  return {
    code: typeof code === 'string' ? code : code,
    message,
    details,
    path,
    timestamp: new Date().toISOString(),
  };
}

// Parse error from response
export function parseApiError(
  error: any,
  status: number,
  path?: string
): ApiError {
  // If already structured API error
  if (error && typeof error === 'object' && error.code && error.message) {
    return error;
  }

  // Map HTTP status to error code
  const errorCode = ERROR_CODE_MAP[status] || ErrorCode.INTERNAL_ERROR;

  // Handle different error types
  if (status === 401) {
    return createApiError(
      errorCode,
      'Authentication required. Please log in.',
      error,
      path
    );
  }

  if (status === 403) {
    return createApiError(
      errorCode,
      'You do not have permission to perform this action.',
      error,
      path
    );
  }

  if (status === 404) {
    return createApiError(
      errorCode,
      'The requested resource was not found.',
      error,
      path
    );
  }

  if (status >= 400 && status < 500) {
    return createApiError(
      errorCode,
      error?.message || 'Invalid request',
      error,
      path
    );
  }

  if (status >= 500) {
    return createApiError(
      errorCode,
      'Internal server error. Please try again later.',
      error,
      path
    );
  }

  // Network or unknown error
  return createApiError(
    ErrorCode.NETWORK_ERROR,
    error?.message || 'Network error occurred',
    error,
    path
  );
}

// Error type guards
export function isApiError(error: any): error is ApiError {
  return error && typeof error === 'object' && error.code && error.message;
}

export function isNetworkError(error: any): boolean {
  return (
    error &&
    (error.name === 'NetworkError' ||
      error.name === 'TypeError' ||
      !error.status)
  );
}

// Check if error is retryable
export function isRetryableError(error: any): boolean {
  // Retry on network errors
  if (isNetworkError(error)) {
    return true;
  }

  // Retry on server errors (5xx)
  if (error.status && error.status >= 500) {
    return true;
  }

  // Retry on rate limiting
  if (error.status === 429) {
    return true;
  }

  // Don't retry on auth errors (4xx except 429)
  if (error.status && error.status >= 400 && error.status < 500) {
    return false;
  }

  return false;
}
