import { NextResponse } from 'next/server';
import { saveSubscription, pushEnabled } from '@/lib/push';

export const dynamic = 'force-dynamic';

// POST: public — store a browser push subscription.
export async function POST(request) {
  if (!pushEnabled()) {
    return NextResponse.json({ error: 'Push is not configured on this deployment' }, { status: 503 });
  }
  const { endpoint, keys, lang = '' } = await request.json().catch(() => ({}));
  if (!endpoint || !keys?.p256dh || !keys?.auth) {
    return NextResponse.json({ error: 'Invalid subscription' }, { status: 400 });
  }
  await saveSubscription({ endpoint, p256dh: keys.p256dh, auth: keys.auth, lang });
  return NextResponse.json({ success: true }, { status: 201 });
}