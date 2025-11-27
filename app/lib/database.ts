// =====================================================
// SHARED DATABASE CLIENT
// Centralized Supabase client configuration
// =====================================================

import { createClient } from '@supabase/supabase-js';

// Re-export Database type from root types for convenience
export type { Database } from '../../types/database';

// Initialize Supabase client for server-side operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Client for server-side operations (using service role key)
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false }
});

// Client for client-side operations (using anon key)
const supabaseAnonUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabaseBrowser = createClient(supabaseAnonUrl, supabaseAnonKey);

// Helper function to get tenant ID from request headers
export function getTenantIdFromRequest(request: Request): string | null {
  return (request.headers as any).get('x-tenant-id') || null;
}

// Helper function to get user ID from request headers
export function getUserIdFromRequest(request: Request): string | null {
  return (request.headers as any).get('x-user-id') || null;
}

// Helper function to get user role from request headers
export function getUserRoleFromRequest(request: Request): string | null {
  return (request.headers as any).get('x-user-role') || null;
}
