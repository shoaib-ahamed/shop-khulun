// =====================================================
// INNGEST SETUP
// Background jobs for offline sync, notifications, and more
// =====================================================

import { Inngest } from 'inngest';

// Create a single client, can be imported anywhere
export const inngest = new Inngest({
  id: 'shop-khulun',
  // Add event schemas here when using TypeScript
  schemas: [],
});

// Event Types
export const events = {
  // Order Events
  'order.created': {
    name: 'order.created',
    data: {
      orderId: '',
      tenantId: '',
      customerId: null as string | null,
      total: 0,
      paymentMethod: '',
    },
  },

  'order.synced': {
    name: 'order.synced',
    data: {
      offlineId: '',
      serverId: '',
      orderNumber: '',
      tenantId: '',
    },
  },

  // Notification Events
  'notification.send': {
    name: 'notification.send',
    data: {
      tenantId: '',
      userId: null as string | null,
      type: 'order_new' as 'order_new' | 'order_status' | 'low_stock' | 'payment_received',
      title: '',
      message: '',
      icon: null as string | null,
      color: null as string | null,
    },
  },

  'sms.send': {
    name: 'sms.send',
    data: {
      tenantId: '',
      to: '',
      message: '',
      template: '',
    },
  },

  // Inventory Events
  'inventory.low_stock': {
    name: 'inventory.low_stock',
    data: {
      tenantId: '',
      productId: '',
      productName: '',
      currentStock: 0,
      threshold: 0,
    },
  },

  // Sync Events
  'sync.offline_orders': {
    name: 'sync.offline_orders',
    data: {
      tenantId: '',
      userId: '',
      orders: [] as any[],
    },
  },

  // Analytics Events
  'analytics.daily_report': {
    name: 'analytics.daily_report',
    data: {
      tenantId: '',
      date: '',
    },
  },

  'analytics.send_daily_summary': {
    name: 'analytics.send_daily_summary',
    data: {
      tenantId: '',
      email: '',
      reportData: {} as any,
    },
  },

  // Email Events
  'email.send': {
    name: 'email.send',
    data: {
      to: '' as string | string[],
      subject: '' as string,
      html: '' as string,
      template: null as string | null,
      data: {} as any,
    },
  },

  // Cleanup Events
  'cleanup.old_data': {
    name: 'cleanup.old_data',
    data: {
      tenantId: '',
      daysOld: 30,
    },
  },
} as const;

// Job Functions
export const jobs = {
  // Process offline orders sync
  syncOfflineOrders: inngest.createFunction(
    { name: 'Sync Offline Orders' },
    { event: events['sync.offline_orders'].name },
    async ({ event, step }) => {
      const { tenantId, userId, orders } = event.data;

      // Process each order
      const results = await step.run('process-orders', async () => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/${tenantId}/orders/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ orders }),
        });

        if (!response.ok) {
          throw new Error('Failed to sync orders');
        }

        return response.json();
      });

      // Send notification for each successful sync
      await step.run('send-notifications', async () => {
        for (const result of results.results) {
          if (result.status === 'success') {
            await inngest.send({
              name: events['notification.send'].name,
              data: {
                tenantId,
                type: 'order_status',
                title: 'Order Synced',
                message: `Order #${result.order_number} has been synced successfully`,
                icon: 'CheckCircle',
                color: '#10B981',
              },
            });
          }
        }
      });

      return { synced: results.synced_count, failed: results.failed_count };
    }
  ),

  // Send SMS notification
  sendSMS: inngest.createFunction(
    { name: 'Send SMS Notification' },
    { event: events['sms.send'].name },
    async ({ event }) => {
      const { tenantId, to, message, template } = event.data;

      // Call SMS API
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/functions/v1/send-sms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        },
        body: JSON.stringify({
          tenant_id: tenantId,
          to,
          message,
          template_type: template,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send SMS');
      }

      return response.json();
    }
  ),

  // Send email notification
  sendEmail: inngest.createFunction(
    { name: 'Send Email' },
    { event: events['email.send'].name },
    async ({ event }) => {
      const { to, subject, html, template, data } = event.data;

      // TODO: Integrate with email service (Resend, SendGrid, etc.)
      console.log('Sending email:', { to, subject, template, data });

      // Example with Resend:
      // const resend = new Resend(process.env.RESEND_API_KEY);
      // await resend.emails.send({
      //   from: 'Shop Khulun <noreply@yourdomain.com>',
      //   to,
      //   subject,
      //   html,
      // });

      return { success: true };
    }
  ),

  // Low stock alert
  checkLowStock: inngest.createFunction(
    { name: 'Check Low Stock' },
    { event: events['inventory.low_stock'].name },
    async ({ event }) => {
      const { tenantId, productId, productName, currentStock, threshold } = event.data;

      // Send notification to all admins
      await inngest.send({
        name: events['notification.send'].name,
        data: {
          tenantId,
          type: 'low_stock',
          title: 'Low Stock Alert',
          message: `${productName} is running low (${currentStock} left, threshold: ${threshold})`,
          icon: 'AlertTriangle',
          color: '#F59E0B',
        },
      });

      // Send SMS to store manager if configured
      // This would be fetched from tenant settings
      await inngest.send({
        name: events['sms.send'].name,
        data: {
          tenantId,
          to: '+8801XXXXXXXXX', // Manager phone
          message: `Low stock alert: ${productName} has only ${currentStock} items left`,
          template: 'low_stock',
        },
      });

      return { alerted: true };
    }
  ),

  // Generate daily analytics report
  generateDailyReport: inngest.createFunction(
    { name: 'Generate Daily Analytics Report' },
    { event: events['analytics.daily_report'].name },
    async ({ event, step }) => {
      const { tenantId, date } = event.data;

      // Generate report data
      const reportData = await step.run('generate-report', async () => {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/${tenantId}/analytics/sales?start=${date}&end=${date}`,
          {
            method: 'GET',
          }
        );

        if (!response.ok) {
          throw new Error('Failed to generate report');
        }

        const result = await response.json();
        return result.analytics;
      });

      // Store report in database
      await step.run('store-report', async () => {
        // TODO: Store report data in daily_summaries table
        console.log('Storing report for', { tenantId, date });
      });

      // Send email to owner
      await step.run('send-email', async () => {
        const tenant = await getTenant(tenantId);
        if (!tenant?.email) return;

        await inngest.send({
          name: events['email.send'].name,
          data: {
            to: tenant.email,
            subject: `Daily Sales Report - ${date}`,
            html: generateReportEmail(reportData),
            template: 'daily_report',
            data: reportData,
          },
        });
      });

      return { reportGenerated: true };
    }
  ),

  // Cleanup old data
  cleanupOldData: inngest.createFunction(
    { name: 'Cleanup Old Data' },
    { event: events['cleanup.old_data'].name },
    async ({ event, step }) => {
      const { tenantId, daysOld } = event.data;

      // Clean up old audit logs
      await step.run('cleanup-audit-logs', async () => {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);

        // TODO: Delete old audit logs
        console.log('Cleaning up audit logs older than', cutoffDate.toISOString());
      });

      // Clean up old analytics events
      await step.run('cleanup-analytics', async () => {
        // TODO: Delete old analytics events
        console.log('Cleaning up analytics events older than', daysOld, 'days');
      });

      // Clean up old notifications
      await step.run('cleanup-notifications', async () => {
        // TODO: Delete old read notifications
        console.log('Cleaning up old notifications');
      });

      return { cleaned: true };
    }
  ),
};

// Helper function to get tenant
async function getTenant(tenantId: string) {
  // TODO: Fetch from database
  return null;
}

// Helper function to generate report email
function generateReportEmail(data: any): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Daily Sales Report</h2>
      <div style="background: #f5f5f5; padding: 20px; border-radius: 8px;">
        <p><strong>Total Sales:</strong> ${data.totalSales || 0} BDT</p>
        <p><strong>Total Orders:</strong> ${data.totalOrders || 0}</p>
        <p><strong>Average Order Value:</strong> ${data.avgOrderValue || 0} BDT</p>
      </div>
      <p style="margin-top: 20px;">Generated by Shop Khulun</p>
    </div>
  `;
}

// Export events and jobs
export { events, jobs };
