import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';

/**
 * Clerk Webhook Handler for Next.js App Router
 * Syncs user data from Clerk to backend MongoDB
 * 
 * Configure in Clerk Dashboard:
 * 1. Webhooks → Add Endpoint
 * 2. URL: https://inv101.onrender.com/api/webhooks/clerk
 * 3. Events: user.created, user.updated, user.deleted
 * 4. Copy signing secret to CLERK_WEBHOOK_SECRET env variable
 */
export async function POST(req: Request) {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
        throw new Error('CLERK_WEBHOOK_SECRET is not set');
    }

    // Get the headers
    const headerPayload = await headers();
    const svix_id = headerPayload.get('svix-id');
    const svix_timestamp = headerPayload.get('svix-timestamp');
    const svix_signature = headerPayload.get('svix-signature');

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Error: Missing svix headers', {
            status: 400,
        });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Create a new Svix instance with your secret
    const wh = new Webhook(WEBHOOK_SECRET);

    let evt: WebhookEvent;

    // Verify the payload with the headers
    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent;
    } catch (err) {
        console.error('Error verifying webhook:', err);
        return new Response('Error: Verification failed', {
            status: 400,
        });
    }

    // Handle the webhook
    const eventType = evt.type;
    console.log(`📥 Clerk webhook received: ${eventType}`);

    // Forward to backend for MongoDB sync
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

    try {
        const response = await fetch(`${backendUrl}/auth/clerk-webhook`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'svix-id': svix_id,
                'svix-timestamp': svix_timestamp,
                'svix-signature': svix_signature,
            },
            body: body,
        });

        if (!response.ok) {
            console.error('Backend webhook sync failed:', await response.text());
        } else {
            console.log(`✅ Synced ${eventType} to backend`);
        }
    } catch (error) {
        console.error('Error forwarding webhook to backend:', error);
        // Don't fail the webhook if backend is down - Clerk will retry
    }

    return new Response('Webhook processed', { status: 200 });
}
