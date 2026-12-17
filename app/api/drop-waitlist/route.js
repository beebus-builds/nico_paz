import { NextResponse } from 'next/server';
import { joinDropWaitlist } from '@/lib/drops';

export const dynamic = 'force-dynamic';

// POST: public — join a drop's early-access waitlist.
export async function POST(request) {
  const { dropId, email, lang = '' } = await request.json().catch(() => ({}));
  if (!dropId) return NextResponse.json({ error: 'dropId required' }, { status: 400 });
  const result = await joinDropWaitlist({ dropId, email, lang });
  if (result.error === 'invalidEmail') return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  if (result.error === 'notFound') return NextResponse.json({ error: 'Drop not found' }, { status: 404 });
  if (result.error === 'ended') return NextResponse.json({ error: 'This drop has ended' }, { status: 409 });
  return NextResponse.json({ success: true, duplicate: result.duplicate === true }, { status: 201 });
}