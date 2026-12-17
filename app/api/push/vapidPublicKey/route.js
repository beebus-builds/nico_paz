import { NextResponse } from 'next/server';
import { vapidPublicKey, pushEnabled } from '@/lib/push';

export const dynamic = 'force-dynamic';

// GET: public — the VAPID public key for browser push subscriptions.
export async function GET() {
  return NextResponse.json({ key: vapidPublicKey(), enabled: pushEnabled() });
}