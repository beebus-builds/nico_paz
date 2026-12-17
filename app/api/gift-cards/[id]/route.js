import { NextResponse } from 'next/server';
import { setGiftCardVoided, deleteGiftCard } from '@/lib/giftcards';
import { isAdminRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// PUT: admin — void or restore a gift card.
export async function PUT(request, { params }) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  const { voided } = await request.json().catch(() => ({}));
  const updated = await setGiftCardVoided(id, voided);
  if (!updated) return NextResponse.json({ error: 'Gift card not found' }, { status: 404 });
  return NextResponse.json(updated);
}

// DELETE: admin — remove a gift card record.
export async function DELETE(request, { params }) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  if (!(await deleteGiftCard(id))) {
    return NextResponse.json({ error: 'Gift card not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Gift card deleted' });
}