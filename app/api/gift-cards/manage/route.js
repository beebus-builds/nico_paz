import { NextResponse } from 'next/server';
import { listGiftCards } from '@/lib/giftcards';

export const dynamic = 'force-dynamic';

// GET: admin-only (protected in proxy.js) — every gift card incl. redeemed/void.
export async function GET() {
  return NextResponse.json(await listGiftCards());
}