'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

interface TenantContextType {
  tenantId: string | null;
  isLoading: boolean;
  error: Error | null;
}

const TenantContext = createContext<TenantContextType>({
  tenantId: null,
  isLoading: true,
  error: null,
});

export function TenantProvider({
  children,
  initialTenantId,
}: {
  children: React.ReactNode;
  initialTenantId?: string | null;
}) {
  const [tenantId, setTenantId] = useState<string | null>(initialTenantId || null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    // Skip if we already have a tenantId
    if (tenantId) {
      setIsLoading(false);
      return;
    }

    const fetchTenant = async () => {
      try {
        const supabase = createClient();
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        // DEBUG: Show full session data
        console.log('🔍 === TENANT CONTEXT DEBUG ===');
        console.log('🔍 User ID:', session?.user?.id);
        console.log('🔍 Full user_metadata:', JSON.stringify(session?.user?.user_metadata, null, 2));
        console.log('🔍 tenant_id in metadata:', session?.user?.user_metadata?.tenant_id);
        console.log('🔍 ===========================');

        if (session?.user) {
          let foundTenantId: string | null = null;

          // PRIORITY 1: Check user_metadata (set during onboarding)
          if (session.user.user_metadata?.tenant_id) {
            foundTenantId = session.user.user_metadata.tenant_id;
            console.log('✅ Found tenant_id in user_metadata:', foundTenantId);
          }

          // PRIORITY 2: Check users table
          if (!foundTenantId) {
            const { data: user, error: userError } = await supabase
              .from('users')
              .select('tenant_id')
              .eq('id', session.user.id)
              .single<{ tenant_id: string | null }>();

            if (userError) {
              console.error('❌ Error fetching user tenant from users table:', userError);
            } else if (user?.tenant_id) {
              foundTenantId = user.tenant_id;
              console.log('✅ Found tenant_id in users table:', foundTenantId);
            }
          }

          // PRIORITY 3: Check user_profiles table
          if (!foundTenantId) {
            const { data: profile, error: profileError } = await supabase
              .from('user_profiles')
              .select('tenant_id')
              .eq('id', session.user.id)
              .single<{ tenant_id: string }>();

            if (profileError) {
              console.error('❌ Error fetching user tenant from user_profiles:', profileError);
            } else if (profile?.tenant_id) {
              foundTenantId = profile.tenant_id;
              console.log('✅ Found tenant_id in user_profiles:', foundTenantId);
            }
          }

          if (foundTenantId) {
            setTenantId(foundTenantId);
            console.log('🎯 Final tenantId set to:', foundTenantId);
          } else {
            console.warn('⚠️ No tenant_id found for user:', session.user.id);
          }
        }

        setIsLoading(false);
      } catch (err) {
        console.error('❌ Tenant context error:', err);
        setError(err as Error);
        setIsLoading(false);
      }
    };

    fetchTenant();
  }, [tenantId]); // Only re-run if tenantId changes (which should only happen via setTenantId)

  return (
    <TenantContext.Provider value={{ tenantId, isLoading, error }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within TenantProvider');
  }
  return context;
}
