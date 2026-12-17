import { NextResponse } from 'next/server';
import { notifyDropWaitlist } from '@/lib/drops';

export const dynamic = 'force-dynamic';

// POST: admin only (protected in proxy.js) — email the early-access waitlist.
export async function POST(request, { params }) {
  const { id } = await params;
  const result = await notifyDropWaitlist(id);
  if (!result) return NextResponse.json({ error: 'Drop not found' }, { status: 404 });
  return NextResponse.json(result);
}