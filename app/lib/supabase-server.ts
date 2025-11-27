// =====================================================
// SUPABASE SERVER CLIENT
// Server-side only Supabase client with auth
// =====================================================

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/**
 * Create Supabase client for authenticated server requests
 * @param authToken - JWT token from client
 */
export function createSupabaseServerClient(authToken?: string) {
  const options: any = {
    auth: { persistSession: false }
  };

  // If auth token is provided, use it for authenticated requests
  if (authToken) {
    options.global = {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    };
  }

  return createClient(supabaseUrl, supabaseServiceKey, options);
}

/**
 * Verify JWT token and get user
 * @param token - JWT token
 */
export async function verifyAuthToken(token: string) {
  const supabase = createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    throw new Error('Invalid or expired token');
  }

  return user;
}

/**
 * Get user with tenant context
 * @param token - JWT token
 */
export async function getUserWithTenant(token: string) {
  const user = await verifyAuthToken(token);

  const tenantId = user.user_metadata?.tenant_id || user.app_metadata?.tenant_id;

  if (!tenantId) {
    throw new Error('User not associated with any tenant');
  }

  return {
    ...user,
    tenant_id: tenantId
  };
}
