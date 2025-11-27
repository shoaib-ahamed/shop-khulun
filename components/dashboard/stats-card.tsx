'use client';

// =====================================================
// DASHBOARD STATS CARD
// Real-time dashboard statistics with loading states
// =====================================================

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, TrendingUp, Package, Users, DollarSign } from 'lucide-react';

interface StatsCardProps {
  tenantId: string;
  title: string;
  metric: 'today_sales' | 'pending_orders' | 'low_stock_products' | 'new_customers_today';
  icon: 'dollar' | 'package' | 'users' | 'trending';
  color?: string;
}

const iconMap = {
  dollar: DollarSign,
  package: Package,
  users: Users,
  trending: TrendingUp,
};

const colorMap = {
  green: 'text-green-600',
  blue: 'text-blue-600',
  yellow: 'text-yellow-600',
  purple: 'text-purple-600',
};

export function StatsCard({ tenantId, title, metric, icon, color = 'blue' }: StatsCardProps) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard', 'stats', tenantId],
    queryFn: () => api.dashboard.getStats(tenantId),
    enabled: !!tenantId,
    // Refetch every 30 seconds for real-time feel
    refetchInterval: 30 * 1000,
  });

  const Icon = iconMap[icon];

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">-</div>
          <p className="text-xs text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">Error</div>
          <p className="text-xs text-muted-foreground">Failed to load</p>
        </CardContent>
      </Card>
    );
  }

  const value = data?.data?.[metric] || 0;
  const displayValue = metric === 'today_sales'
    ? `৳${value.toLocaleString('en-BD', { minimumFractionDigits: 2 })}`
    : value.toLocaleString();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${colorMap[color as keyof typeof colorMap]}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{displayValue}</div>
        <p className="text-xs text-muted-foreground">
          Updated just now
        </p>
      </CardContent>
    </Card>
  );
}
