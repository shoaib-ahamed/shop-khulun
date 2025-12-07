import { NextRequest, NextResponse } from 'next/server';
import { createApiError, ErrorCode, parseApiError } from '@/lib/api-errors';
import { getUserWithTenant } from '@/app/lib/supabase-server';

export interface AuthenticatedRequest extends NextRequest {
    user?: any;
}

export async function withAuth(
    request: NextRequest,
    params: { tenant: string },
    handler: (req: AuthenticatedRequest) => Promise<NextResponse>
) {
    try {
        const { tenant } = params;

        // Get and verify auth token
        const authHeader = request.headers.get('authorization');
        const token = authHeader?.replace('Bearer ', '');

        if (!token) {
            const error = createApiError(
                ErrorCode.UNAUTHORIZED,
                'Authentication required',
                null,
                `/api/${tenant}/products`
            );
            return NextResponse.json({ error }, { status: 401 });
        }

        // Verify user and tenant
        let user;
        try {
            user = await getUserWithTenant(token);
        } catch (error: any) {
            const apiError = parseApiError(error, 401, `/api/${tenant}/products`);
            return NextResponse.json({ error: apiError }, { status: 401 });
        }

        // Verify tenant match
        if (user.tenant_id !== tenant) {
            const error = createApiError(
                ErrorCode.FORBIDDEN,
                'Access denied: tenant mismatch',
                { userTenant: user.tenant_id, pathTenant: tenant },
                `/api/${tenant}/products`
            );
            return NextResponse.json({ error }, { status: 403 });
        }

        // Attach user to request (simulated by passing to handler)
        // Since NextRequest is immutable, we can't easily attach properties to it directly
        // without casting or wrapping. For this helper, we'll just pass control to the handler.
        // If the handler needs the user, we might need a different pattern or pass it as an argument.

        // However, for now, we are just validating.
        // If we want to pass the user, we can return it.

        return handler(request);

    } catch (error: any) {
        console.error('Auth middleware error:', error);
        const apiError = parseApiError(error, 500, request.url);
        return NextResponse.json({ error: apiError }, { status: 500 });
    }
}

// Alternative approach: specific function to get user or throw
export async function requireAuth(request: NextRequest, tenantId: string) {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
        throw createApiError(
            ErrorCode.UNAUTHORIZED,
            'Authentication required',
            null,
            request.url
        );
    }

    let user;
    try {
        user = await getUserWithTenant(token);
    } catch (error: any) {
        throw parseApiError(error, 401, request.url);
    }

    if (user.tenant_id !== tenantId) {
        throw createApiError(
            ErrorCode.FORBIDDEN,
            'Access denied: tenant mismatch',
            { userTenant: user.tenant_id, pathTenant: tenantId },
            request.url
        );
    }

    return { user, token };
}
