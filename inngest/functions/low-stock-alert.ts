import { inngest } from '@/lib/ingest';

export const lowStockAlert = inngest.createFunction(
    {
        id: 'low-stock-alert',
        name: 'Low Stock Alert',
    },
    { event: 'inventory.low_stock' },
    async ({ event, step }) => {
        const { tenantId, product } = event.data;

        // Create in-app notification
        await step.run('create-notification', async () => {
            // TODO: Call API to create notification
            console.log(`Low stock alert for ${product.name} (${product.quantity} remaining)`);
        });

        // Send email alert (future implementation)
        await step.run('send-email', async () => {
            console.log(`Would send email alert for ${product.name}`);
            // TODO: Integrate with email service (SendGrid, AWS SES, etc.)
        });

        // Send SMS alert (future implementation)
        await step.run('send-sms', async () => {
            console.log(`Would send SMS alert for ${product.name}`);
            // TODO: Integrate with SMS service (Twilio, etc.)
        });

        return { success: true, productId: product.id };
    }
);
