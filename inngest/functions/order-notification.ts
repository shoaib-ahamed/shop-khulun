import { inngest } from '@/lib/ingest';

export const orderNotification = inngest.createFunction(
    {
        id: 'order-notification',
        name: 'Order Notification',
    },
    { event: 'order.created' },
    async ({ event, step }) => {
        const { order_id, total, source } = event.data;

        // Log order creation
        await step.run('log-order', async () => {
            console.log(`Order ${order_id} created via ${source} for $${total}`);
        });

        // Send SMS receipt (future implementation)
        await step.run('send-sms-receipt', async () => {
            console.log(`Would send SMS receipt for order ${order_id}`);
            // TODO: Integrate with SMS service
        });

        // Send email confirmation (future implementation)
        await step.run('send-email-receipt', async () => {
            console.log(`Would send email receipt for order ${order_id}`);
            // TODO: Integrate with email service
        });

        return { success: true, orderId: order_id };
    }
);
