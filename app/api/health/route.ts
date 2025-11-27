// =====================================================
// HEALTH CHECK ENDPOINT
// Monitor API, database, and service health
// =====================================================

import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/app/lib/supabase-server';
import { getRequestMetrics } from '@/lib/api-client';

interface HealthCheck {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  responseTime?: number;
  error?: string;
  details?: any;
}

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  checks: HealthCheck[];
  metrics: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    retriedRequests: number;
  };
}

// In-memory uptime tracker
const startTime = Date.now();

async function checkDatabase(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase
      .from('tenants')
      .select('id')
      .limit(1);

    if (error) throw error;

    return {
      name: 'database',
      status: 'healthy',
      responseTime: Date.now() - start,
      details: { connection: 'active' },
    };
  } catch (error: any) {
    return {
      name: 'database',
      status: 'unhealthy',
      responseTime: Date.now() - start,
      error: error.message,
    };
  }
}

async function checkAPI(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    const metrics = getRequestMetrics();

    return {
      name: 'api',
      status: 'healthy',
      responseTime: Date.now() - start,
      details: {
        status: 'active',
        metrics: {
          total: metrics.total,
          successful: metrics.successful,
          failed: metrics.failed,
        },
      },
    };
  } catch (error: any) {
    return {
      name: 'api',
      status: 'degraded',
      responseTime: Date.now() - start,
      error: error.message,
    };
  }
}

async function checkMemory(): Promise<HealthCheck> {
  const start = Date.now();

  try {
    const memUsage = process.memoryUsage();
    const memUsedMB = memUsage.heapUsed / 1024 / 1024;
    const memTotalMB = memUsage.heapTotal / 1024 / 1024;
    const memUsagePercent = (memUsedMB / memTotalMB) * 100;

    let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

    if (memUsagePercent > 90) {
      status = 'unhealthy';
    } else if (memUsagePercent > 75) {
      status = 'degraded';
    }

    return {
      name: 'memory',
      status,
      responseTime: Date.now() - start,
      details: {
        used: `${memUsedMB.toFixed(2)} MB`,
        total: `${memTotalMB.toFixed(2)} MB`,
        usage: `${memUsagePercent.toFixed(2)}%`,
      },
    };
  } catch (error: any) {
    return {
      name: 'memory',
      status: 'unhealthy',
      responseTime: Date.now() - start,
      error: error.message,
    };
  }
}

// GET /api/health - Full health check
export async function GET(request: NextRequest) {
  const checks: HealthCheck[] = [];

  const results = await Promise.allSettled([
    checkDatabase(),
    checkAPI(),
    checkMemory(),
  ]);

  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      checks.push(result.value);
    } else {
      checks.push({
        name: 'unknown',
        status: 'unhealthy',
        error: result.reason?.message || 'Unknown error',
      });
    }
  });

  const hasUnhealthy = checks.some((check) => check.status === 'unhealthy');
  const hasDegraded = checks.some((check) => check.status === 'degraded');

  const overallStatus: 'healthy' | 'degraded' | 'unhealthy' =
    hasUnhealthy ? 'unhealthy' :
    hasDegraded ? 'degraded' : 'healthy';

  const metrics = getRequestMetrics();

  const healthStatus: HealthStatus = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    uptime: Date.now() - startTime,
    checks,
    metrics: {
      totalRequests: metrics.total,
      successfulRequests: metrics.successful,
      failedRequests: metrics.failed,
      retriedRequests: metrics.retried,
    },
  };

  const statusCode = overallStatus === 'healthy' ? 200 :
                     overallStatus === 'degraded' ? 200 : 503;

  return NextResponse.json(healthStatus, { status: statusCode });
}

// GET /api/health/ready - Readiness probe
export async function GET_ready(request: NextRequest) {
  try {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.from('tenants').select('id').limit(1);

    if (error) throw error;

    return NextResponse.json(
      { status: 'ready', timestamp: new Date().toISOString() },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        status: 'not_ready',
        error: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 503 }
    );
  }
}

// GET /api/health/live - Liveness probe
export async function GET_live(request: NextRequest) {
  return NextResponse.json(
    { status: 'alive', timestamp: new Date().toISOString() },
    { status: 200 }
  );
}
