'use client';

// =====================================================
// API ERROR CONTEXT
// Centralized error handling for API errors
// =====================================================

import React, { createContext, useContext, useState, useCallback } from 'react';
import { ApiError, ErrorCode, isApiError } from '@/lib/api-errors';
import { toast } from 'sonner';

interface ErrorState {
  error: ApiError | null;
  hasError: boolean;
  errorCount: number;
}

interface ErrorContextType {
  error: ApiError | null;
  hasError: boolean;
  errorCount: number;
  handleError: (error: any, context?: string) => void;
  clearError: () => void;
  getErrorMessage: (error: any) => string;
  isAuthError: (error: any) => boolean;
  isValidationError: (error: any) => boolean;
  isNetworkError: (error: any) => boolean;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export function ErrorProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ErrorState>({
    error: null,
    hasError: false,
    errorCount: 0,
  });

  const getErrorMessage = useCallback((error: any): string => {
    if (isApiError(error)) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    if (error?.message) {
      return error.message;
    }

    if (error?.error?.message) {
      return error.error.message;
    }

    return 'An unexpected error occurred';
  }, []);

  const isAuthError = useCallback((error: any): boolean => {
    if (isApiError(error)) {
      return (
        error.code === ErrorCode.UNAUTHORIZED ||
        error.code === ErrorCode.FORBIDDEN ||
        error.code === ErrorCode.TOKEN_EXPIRED ||
        error.code === ErrorCode.INVALID_TOKEN
      );
    }

    if (error?.status === 401 || error?.status === 403) {
      return true;
    }

    return false;
  }, []);

  const isValidationError = useCallback((error: any): boolean => {
    if (isApiError(error)) {
      return (
        error.code === ErrorCode.VALIDATION_ERROR ||
        error.code === ErrorCode.MISSING_REQUIRED_FIELD ||
        error.code === ErrorCode.INVALID_FORMAT
      );
    }

    if (error?.status === 400 || error?.status === 422) {
      return true;
    }

    return false;
  }, []);

  const isNetworkError = useCallback((error: any): boolean => {
    if (isApiError(error)) {
      return (
        error.code === ErrorCode.NETWORK_ERROR ||
        error.code === ErrorCode.CONNECTION_ERROR ||
        error.code === ErrorCode.TIMEOUT_ERROR ||
        error.code === ErrorCode.RATE_LIMIT_EXCEEDED
      );
    }

    if (!error?.status || error?.status === 0) {
      return true;
    }

    return false;
  }, []);

  const handleError = useCallback(
    (error: any, context?: string) => {
      console.error(`[Error Handler${context ? ` (${context})` : ''}]:`, error);

      // Format error
      let apiError: ApiError;

      if (isApiError(error)) {
        apiError = error;
      } else if (error?.response?.data?.error) {
        apiError = error.response.data.error;
      } else {
        // Convert to API error
        apiError = {
          code: ErrorCode.INTERNAL_ERROR,
          message: getErrorMessage(error),
          details: error,
          timestamp: new Date().toISOString(),
        };
      }

      // Add context if provided
      if (context && !apiError.path) {
        apiError.path = context;
      }

      // Update state
      setState((prev) => ({
        ...prev,
        error: apiError,
        hasError: true,
        errorCount: prev.errorCount + 1,
      }));

      // Show toast notification for non-auth errors
      // Auth errors are handled separately (e.g., redirect to login)
      if (!isAuthError(apiError)) {
        const message = apiError.message;

        if (isValidationError(apiError)) {
          toast.error(message);
        } else if (isNetworkError(apiError)) {
          toast.error('Network error: Please check your connection');
        } else {
          toast.error(message);
        }
      }

      // Log to analytics (in production)
      // analytics.track('error_occurred', {
      //   code: apiError.code,
      //   message: apiError.message,
      //   context,
      //   timestamp: apiError.timestamp,
      // });

      // In production, send error to error tracking service
      // Sentry, Bugsnag, etc.
      if (typeof window !== 'undefined' && (window as any).Sentry) {
        (window as any).Sentry.captureException(error);
      }
    },
    [getErrorMessage, isAuthError, isValidationError, isNetworkError]
  );

  const clearError = useCallback(() => {
    setState({
      error: null,
      hasError: false,
      errorCount: 0,
    });
  }, []);

  const value: ErrorContextType = {
    error: state.error,
    hasError: state.hasError,
    errorCount: state.errorCount,
    handleError,
    clearError,
    getErrorMessage,
    isAuthError,
    isValidationError,
    isNetworkError,
  };

  return <ErrorContext.Provider value={value}>{children}</ErrorContext.Provider>;
}

export function useApiError() {
  const context = useContext(ErrorContext);

  if (context === undefined) {
    throw new Error('useApiError must be used within an ErrorProvider');
  }

  return context;
}

// =====================================================
// ERROR COMPONENTS
// =====================================================

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ApiErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType<{ error: Error }> },
  ErrorBoundaryState
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Log to error tracking service
    if (typeof window !== 'undefined' && (window as any).Sentry) {
      (window as any).Sentry.captureException(error, { extra: errorInfo });
    }
  }

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        const Fallback = this.props.fallback;
        return <Fallback error={this.state.error} />;
      }

      return (
        <div style={{ padding: '20px', color: 'red' }}>
          <h2>Something went wrong</h2>
          <pre>{this.state.error.message}</pre>
        </div>
      );
    }

    return this.props.children;
  }
}

// =====================================================
// ERROR HOOKS FOR SPECIFIC SCENARIOS
// =====================================================

export function useAuthErrorHandler() {
  const { handleError, isAuthError } = useApiError();

  const handleAuthError = useCallback(
    (error: any) => {
      if (isAuthError(error)) {
        // Clear auth state
        if (typeof window !== 'undefined') {
          localStorage.removeItem('sb-auth-token');
          // Redirect to login
          window.location.href = '/login';
        }
      } else {
        handleError(error, 'auth');
      }
    },
    [handleError, isAuthError]
  );

  return { handleAuthError, isAuthError };
}

export function useFormErrorHandler() {
  const { handleError, isValidationError, getErrorMessage } = useApiError();

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleFormError = useCallback(
    (error: any) => {
      if (isValidationError(error)) {
        // Parse field errors from API response
        const errors: Record<string, string> = {};

        if (error.details) {
          if (Array.isArray(error.details)) {
            error.details.forEach((detail: any) => {
              if (detail.field) {
                errors[detail.field] = detail.message || 'Invalid value';
              }
            });
          } else if (typeof error.details === 'object') {
            Object.entries(error.details).forEach(([field, message]) => {
              errors[field] = message as string;
            });
          }
        }

        setFieldErrors(errors);
        return errors;
      } else {
        const message = getErrorMessage(error);
        setFieldErrors({ _form: message });
        return { _form: message };
      }
    },
    [isValidationError, getErrorMessage]
  );

  const clearErrors = useCallback(() => {
    setFieldErrors({});
  }, []);

  return {
    fieldErrors,
    handleFormError,
    clearErrors,
  };
}

export function useAsyncErrorHandler() {
  const { handleError } = useApiError();

  const withErrorHandler = useCallback(
    <T extends any[], R>(
      asyncFn: (...args: T) => Promise<R>
    ) => {
      return async (...args: T): Promise<R | undefined> => {
        try {
          return await asyncFn(...args);
        } catch (error) {
          handleError(error);
          return undefined;
        }
      };
    },
    [handleError]
  );

  return { withErrorHandler };
}
