import { NextResponse } from 'next/server';
import { removeSubscription } from '@/lib/push';

export const dynamic = 'force-dynamic';

// DELETE: public — remove a push subscription (opt-out).
export async function DELETE(request) {
  const { endpoint } = await request.json().catch(() => ({}));
  if (!endpoint) return NextResponse.json({ error: 'endpoint required' }, { status: 400 });
  await removeSubscription(endpoint);
  return NextResponse.json({ success: true });
}