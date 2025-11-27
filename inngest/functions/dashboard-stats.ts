import { inngest } from '@/lib/ingest';

export const dashboardStatsLoaded = inngest.createFunction(
    {
        id: 'dashboard-stats-loaded',
        name: 'Dashboard Stats Loaded',
    },
    { event: 'dashboard.stats.loaded' },
    async ({ event, step }) => {
        const { tenantId, stats } = event.data;

        await step.run('log-stats-load', async () => {
            console.log(`Dashboard stats loaded for tenant ${tenantId}:`, stats);
        });

        // Check for critical thresholds
        await step.run('check-thresholds', async () => {
            if (stats.low_stock_products > 10) {
                await inngest.send({
                    name: 'alert.critical_low_stock',
                    data: { tenantId, count: stats.low_stock_products },
                });
            }

            if (stats.pending_orders > 50) {
                await inngest.send({
                    name: 'alert.high_pending_orders',
                    data: { tenantId, count: stats.pending_orders },
                });
            }
        });

        return { success: true, tenantId };
    }
);
