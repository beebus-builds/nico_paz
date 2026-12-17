import { NextResponse } from 'next/server';
import { purchaseGiftCard } from '@/lib/giftcards';

export const dynamic = 'force-dynamic';

// POST: public — buy a gift card (demo store: mock payment, like checkout).
export async function POST(request) {
  const { amount, buyerEmail, recipientEmail = '', message = '' } = await request.json().catch(() => ({}));
  const card = await purchaseGiftCard({ amount, buyerEmail, recipientEmail, message });
  if (!card) {
    return NextResponse.json({ error: 'Amount must be $5–$500 and buyer email valid' }, { status: 400 });
  }
  return NextResponse.json(
    { code: card.code, amount: card.amount, balance: card.balance, expiresAt: card.expiresAt },
    { status: 201 }
  );
}