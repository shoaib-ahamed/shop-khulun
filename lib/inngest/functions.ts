// =====================================================
// INNGEST FUNCTIONS FOR CLIENT
// Trigger background jobs from UI
// =====================================================

import { inngest, events } from './client';

export class InngestClient {
  // Send SMS
  static async sendSMS(data: {
    tenantId: string;
    to: string;
    message: string;
    template?: string;
  }) {
    return inngest.send({
      name: events['sms.send'].name,
      data,
    });
  }

  // Send email
  static async sendEmail(data: {
    to: string | string[];
    subject: string;
    html: string;
    template?: string;
    templateData?: Record<string, any>;
  }) {
    return inngest.send({
      name: events['email.send'].name,
      data: {
        ...data,
        template: data.template || null,
        data: data.templateData || {},
      },
    });
  }

  // Trigger low stock check
  static async checkLowStock(data: {
    tenantId: string;
    productId: string;
    productName: string;
    currentStock: number;
    threshold: number;
  }) {
    return inngest.send({
      name: events['inventory.low_stock'].name,
      data,
    });
  }

  // Sync offline orders
  static async syncOfflineOrders(data: {
    tenantId: string;
    userId: string;
    orders: any[];
  }) {
    return inngest.send({
      name: events['sync.offline_orders'].name,
      data,
    });
  }

  // Generate daily report
  static async generateDailyReport(data: { tenantId: string; date: string }) {
    return inngest.send({
      name: events['analytics.daily_report'].name,
      data,
    });
  }

  // Send daily summary email
  static async sendDailySummary(data: {
    tenantId: string;
    email: string;
    reportData: any;
  }) {
    return inngest.send({
      name: events['analytics.send_daily_summary'].name,
      data,
    });
  }

  // Send notification
  static async sendNotification(data: {
    tenantId: string;
    userId?: string;
    type: 'order_new' | 'order_status' | 'low_stock' | 'payment_received';
    title: string;
    message: string;
    icon?: string;
    color?: string;
  }) {
    return inngest.send({
      name: events['notification.send'].name,
      data,
    });
  }

  // Cleanup old data
  static async cleanupOldData(data: { tenantId: string; daysOld?: number }) {
    return inngest.send({
      name: events['cleanup.old_data'].name,
      data: {
        tenantId: data.tenantId,
        daysOld: data.daysOld || 30,
      },
    });
  }
}
