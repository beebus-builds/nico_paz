import { NextResponse } from 'next/server';
import { getReferralLeaderboard } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

// GET: public — top referrers, emails masked.
export async function GET() {
  return NextResponse.json(await getReferralLeaderboard());
}