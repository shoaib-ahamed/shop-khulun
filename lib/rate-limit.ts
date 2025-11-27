// =====================================================
// RATE LIMITING UTILITY
// In-memory rate limiter with token bucket algorithm
// =====================================================

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  max: number; // Max requests per window
  keyGenerator?: (request: Request) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  message?: string;
}

interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

class MemoryStore {
  private store = new Map<string, TokenBucket>();

  constructor(private defaultOptions: RateLimitOptions) {}

  get(key: string): TokenBucket | undefined {
    return this.store.get(key);
  }

  set(key: string, bucket: TokenBucket): void {
    this.store.set(key, bucket);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  getSize(): number {
    return this.store.size;
  }
}

export class RateLimiter {
  private store: MemoryStore;

  constructor(private options: RateLimitOptions) {
    this.store = new MemoryStore(options);
    this.options = {
      keyGenerator: (request: Request) => {
        // Get IP from headers (handles proxies)
        const forwarded = request.headers.get('x-forwarded-for');
        const ip = forwarded ? forwarded.split(',')[0].trim() : '127.0.0.1';
        return ip;
      },
      skipSuccessfulRequests: false,
      skipFailedRequests: false,
      message: 'Too many requests, please try again later',
      ...options,
    };
  }

  async check(request: Request): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    resetTime: number;
  }> {
    const key = this.options.keyGenerator!(request);
    const bucket = this.getOrCreateBucket(key);

    const now = Date.now();
    const windowMs = this.options.windowMs;

    // Refill tokens based on time elapsed
    const timePassed = now - bucket.lastRefill;
    const tokensToAdd = Math.floor(timePassed / windowMs) * this.options.max;

    if (tokensToAdd > 0) {
      bucket.tokens = Math.min(this.options.max, bucket.tokens + tokensToAdd);
      bucket.lastRefill = now;
    }

    // Check if we have tokens
    if (bucket.tokens > 0) {
      bucket.tokens--;
      this.store.set(key, bucket);

      return {
        success: true,
        limit: this.options.max,
        remaining: bucket.tokens,
        resetTime: now + windowMs,
      };
    }

    // No tokens available
    return {
      success: false,
      limit: this.options.max,
      remaining: 0,
      resetTime: bucket.lastRefill + windowMs,
    };
  }

  private getOrCreateBucket(key: string): TokenBucket {
    let bucket = this.store.get(key);

    if (!bucket) {
      bucket = {
        tokens: this.options.max,
        lastRefill: Date.now(),
      };
      this.store.set(key, bucket);
    }

    return bucket;
  }

  reset(key: string): void {
    this.store.delete(key);
  }

  resetAll(): void {
    this.store.clear();
  }

  getStatus(key: string): TokenBucket | undefined {
    return this.store.get(key);
  }
}

// Predefined rate limiters for different endpoints
export const rateLimiters = {
  // General API: 100 requests per minute
  general: new RateLimiter({
    windowMs: 60 * 1000,
    max: 100,
  }),

  // Strict API: 10 requests per minute
  strict: new RateLimiter({
    windowMs: 60 * 1000,
    max: 10,
  }),

  // Login: 5 requests per minute
  auth: new RateLimiter({
    windowMs: 60 * 1000,
    max: 5,
    message: 'Too many login attempts, please try again after 1 minute',
  }),

  // Bulk operations: 10 requests per hour
  bulk: new RateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: 'Bulk operation limit reached, please try again later',
  }),

  // File uploads: 20 requests per hour
  upload: new RateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 20,
    message: 'Upload limit reached, please try again later',
  }),

  // Export: 5 requests per hour
  export: new RateLimiter({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: 'Export limit reached, please try again later',
  }),
};

// =====================================================
// MIDDLEWARE HELPER
// =====================================================

export function createRateLimitMiddleware(limiter: RateLimiter) {
  return async (request: Request): Promise<Response | null> => {
    const result = await limiter.check(request);

    if (!result.success) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: limiter.options.message || 'Too many requests',
            limit: result.limit,
            remaining: result.remaining,
            resetTime: result.resetTime,
          },
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': result.limit.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': result.resetTime.toString(),
            'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    return null; // Continue to next middleware
  };
}

// =====================================================
// DECORATOR FOR API ROUTES
// =====================================================

export function withRateLimit(limiter: RateLimiter) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (request: Request, ...args: any[]) {
      const rateLimitResult = await limiter.check(request);

      // Add rate limit headers to response
      const originalResponse = await method.apply(this, [request, ...args]);

      if (originalResponse && originalResponse.headers) {
        originalResponse.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString());
        originalResponse.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
        originalResponse.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
      }

      return originalResponse;
    };
  };
}

// =====================================================
// USAGE IN API ROUTES
// =====================================================

/*
// Example usage in Next.js API route:
import { rateLimiters, createRateLimitMiddleware } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
  const rateLimitMiddleware = createRateLimitMiddleware(rateLimiters.general);
  const rateLimitResponse = await rateLimitMiddleware(request);

  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  // Continue with your API logic
  return NextResponse.json({ data: 'success' });
}

// Or use decorator:
class CustomerAPI {
  @withRateLimit(rateLimiters.general)
  async GET(request: Request) {
    return NextResponse.json({ data: 'success' });
  }
}
*/

// =====================================================
// REDIS-BASED RATE LIMITER (FOR PRODUCTION)
// =====================================================

/*
import Redis from 'ioredis';

export class RedisRateLimiter {
  private redis: Redis;

  constructor(private options: RateLimitOptions & { redis: Redis }) {
    this.redis = options.redis;
  }

  async check(request: Request): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    resetTime: number;
  }> {
    const key = `ratelimit:${this.options.keyGenerator?.(request) || 'default'}`;
    const window = Math.floor(Date.now() / this.options.windowMs);
    const redisKey = `${key}:${window}`;

    const multi = this.redis.multi();
    multi.incr(redisKey);
    multi.expire(redisKey, Math.ceil(this.options.windowMs / 1000));
    const results = await multi.exec();

    const current = results?.[0]?.[1] as number || 0;

    if (current > this.options.max) {
      return {
        success: false,
        limit: this.options.max,
        remaining: 0,
        resetTime: (window + 1) * this.options.windowMs,
      };
    }

    return {
      success: true,
      limit: this.options.max,
      remaining: this.options.max - current,
      resetTime: (window + 1) * this.options.windowMs,
    };
  }
}
*/
