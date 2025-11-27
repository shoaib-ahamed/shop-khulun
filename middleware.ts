import { NextRequest, NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/**
 * Middleware for handling subdomain-based tenant routing
 * - app.zatiq.com → Admin/Dashboard
 * - store1.zatiq.com → Tenant storefront
 * - store2.zatiq.com → Another tenant storefront
 */
export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // Skip for static files and Next.js internals
  if (
    url.pathname.startsWith('/_next/') ||
    url.pathname.startsWith('/static/') ||
    url.pathname === '/favicon.ico' ||
    url.pathname.startsWith('/api/')
  ) {
    return NextResponse.next();
  }

  // Remove port and extract subdomain
  const cleanHostname = hostname.replace(/:3000$/, '');
  const parts = cleanHostname.split('.');
  const subdomain = parts.length > 2 ? parts[0] : null;

  // Public paths that don't require auth
  const publicPaths = ['/login', '/register', '/onboarding', '/auth/callback', '/error'];
  const isPublicPath = publicPaths.some(path => request.nextUrl.pathname.startsWith(path));

  // Main app routes (dashboard, admin)
  if ((subdomain && ['app', 'admin', 'dashboard'].includes(subdomain)) || (cleanHostname === 'localhost' && !isPublicPath)) {
    try {
      // Use SSR helper to manage session
      const { response, user, error, supabase } = await updateSession(request);

      if (error || !user) {
        // Invalid/missing session, redirect to login
        if (!isPublicPath) {
          return NextResponse.redirect(new URL('/login', request.url));
        }
        return response;
      }

      // Get user metadata (tenant_id)
      const tenantId = user.user_metadata?.tenant_id || user.app_metadata?.tenant_id;

      if (!tenantId) {
        // If no tenant, redirect to onboarding (unless already there)
        if (!request.nextUrl.pathname.startsWith('/onboarding')) {
          return NextResponse.redirect(new URL('/onboarding', request.url));
        }
        return response;
      }

      // Set tenant context headers
      response.headers.set('x-tenant-id', tenantId);
      response.headers.set('x-user-id', user.id);
      response.headers.set('x-user-role', user.user_metadata?.role || 'cashier');

      return response;
    } catch (error) {
      console.error('Middleware auth error:', error);
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Tenant storefront routes
  // Examples: myshop.zatiq.com, store1.zatiq.com, etc.
  if (subdomain && subdomain !== 'www') {
    try {
      const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false }
      });

      // Check if it's a tenant subdomain (not 'app', 'admin', etc.)
      const mainDomains = ['localhost:3000', 'zatiq.com', 'yourdomain.com'];
      if (mainDomains.includes(parts.slice(-2).join('.')) || parts[parts.length - 1] === 'localhost') {
        // Look up tenant by subdomain
        const { data: tenant, error } = await supabase
          .from('tenants')
          .select('*')
          .eq('subdomain', subdomain)
          .single();

        if (error || !tenant) {
          // Tenant not found, show 404
          return NextResponse.rewrite(new URL('/404', request.url));
        }

        // Tenant is suspended
        if (tenant.suspended_at) {
          return NextResponse.rewrite(new URL('/suspended', request.url));
        }

        // Trial expired
        if (tenant.trial_ends_at && new Date(tenant.trial_ends_at) < new Date()) {
          return NextResponse.rewrite(new URL('/trial-expired', request.url));
        }

        // Set tenant context headers and rewrite to storefront
        const response = NextResponse.rewrite(
          new URL(`/store/${tenant.id}${url.pathname}`, request.url)
        );

        response.headers.set('x-tenant-id', tenant.id);
        response.headers.set('x-tenant-subdomain', subdomain);
        response.headers.set('x-tenant-plan', tenant.plan);
        response.headers.set('x-tenant-currency', tenant.currency);
        response.headers.set('x-tenant-language', tenant.theme?.language || 'en');

        return response;
      }
    } catch (error) {
      console.error('Middleware tenant lookup error:', error);
      return NextResponse.rewrite(new URL('/404', request.url));
    }
  }

  // Root domain - redirect to app
  if (cleanHostname === 'localhost:3000' || parts.slice(-2).join('.') === 'zatiq.com') {
    // Check if user is authenticated
    const token = request.cookies.get('sb-auth-token')?.value;

    if (token) {
      try {
        const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
          auth: { persistSession: false }
        });

        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (!error && user) {
          // User is authenticated, redirect to app
          return NextResponse.redirect(new URL('/app', request.url));
        }
      } catch (error) {
        console.error('Auth check error:', error);
      }
    }

    // Not authenticated, show landing page
    return NextResponse.next();
  }

  return NextResponse.next();
}

/**
 * Configure which paths the middleware runs on
 * Exclude static files and API routes
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'
  ]
};

/**
 * Helper function to verify JWT token
 * In production, you might want to cache this or use a different approach
 */
async function verifyToken(token: string) {
  const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false }
  });

  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    throw new Error('Invalid token');
  }

  return user;
}

/**
 * Get tenant information by subdomain
 */
async function getTenantBySubdomain(subdomain: string) {
  const supabase = createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false }
  });

  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('subdomain', subdomain)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

/**
 * Check if subdomain is a main domain (app, admin, etc.)
 */
function isMainDomain(subdomain: string | null): boolean {
  const mainDomains = ['app', 'admin', 'dashboard', 'www'];
  return !subdomain || mainDomains.includes(subdomain);
}
