import { NextRequest, NextResponse } from 'next/server';
import { serve } from 'inngest/next';
import { inngest } from '@/lib/ingest';

// Import Inngest functions
import { dashboardStatsLoaded } from '@/inngest/functions/dashboard-stats';
import { lowStockAlert } from '@/inngest/functions/low-stock-alert';
import { orderNotification } from '@/inngest/functions/order-notification';
import { dailyReport } from '@/inngest/functions/daily-report';

// Register all functions
const functions = [
    dashboardStatsLoaded,
    lowStockAlert,
    orderNotification,
    dailyReport,
];

export const { GET, POST, PUT } = serve({
    client: inngest,
    functions,
});
