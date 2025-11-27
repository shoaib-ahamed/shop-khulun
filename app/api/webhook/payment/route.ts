import { NextRequest, NextResponse } from 'next/server';
import { inngest } from '@/lib/ingest';

// POST webhook handler for payment notifications
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Verify webhook signature (implement based on payment provider)
        // const signature = request.headers.get('x-webhook-signature');
        // if (!verifySignature(body, signature)) {
        //   return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
        // }

        // Send event to Inngest for processing
        await inngest.send({
            name: 'payment.webhook.received',
            data: {
                provider: 'bkash', // or 'nagad', 'ssl'
                event: body.event_type,
                payload: body,
            },
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Payment webhook error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to process webhook' },
            { status: 500 }
        );
    }
}
