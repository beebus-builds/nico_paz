import { NextResponse } from 'next/server';
import { validateGiftCard } from '@/lib/giftcards';

export const dynamic = 'force-dynamic';

// GET: public — validate a gift card code at checkout (?code=).
// Returns money fields only; buyer/recipient data is never exposed.
export async function GET(request) {
  const code = new URL(request.url).searchParams.get('code') || '';
  const result = await validateGiftCard(code);
  return NextResponse.json(result, { status: result.valid ? 200 : 404 });
}