import { Inngest } from 'inngest';

export const inngest = new Inngest({
    // Inngest API key – should be provided via NEXT_PUBLIC_INNGEST_EVENT_KEY in .env.local
    apiKey: process.env.NEXT_PUBLIC_INNGEST_EVENT_KEY!,
});
