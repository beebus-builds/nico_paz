import { NextResponse } from 'next/server';
import { registerReferrer } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

// POST: public — claim a referral code for an email.
export async function POST(request) {
  const { email } = await request.json().catch(() => ({}));
  const code = await registerReferrer(email);
  if (!code) return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  return NextResponse.json({ code });
}