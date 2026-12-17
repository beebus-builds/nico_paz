import { NextResponse } from 'next/server';
import { getMyReferrals } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

// GET: public — the fan's own referral code + stats (?email=).
export async function GET(request) {
  const email = new URL(request.url).searchParams.get('email') || '';
  const data = await getMyReferrals(email);
  if (!data) return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  return NextResponse.json(data);
}