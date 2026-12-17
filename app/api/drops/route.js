import { NextResponse } from 'next/server';
import { listDrops, createDrop } from '@/lib/drops';

export const dynamic = 'force-dynamic';

// GET: public — drops with derived phase + product + waitlist counts.
export async function GET() {
  return NextResponse.json(await listDrops());
}

// POST: admin only (protected in proxy.js) — schedule a drop.
export async function POST(request) {
  const { productId, releaseAt, note = '' } = await request.json().catch(() => ({}));
  if (!productId || !releaseAt) {
    return NextResponse.json({ error: 'productId and releaseAt are required' }, { status: 400 });
  }
  const drop = await createDrop({ productId, releaseAt, note });
  if (!drop) return NextResponse.json({ error: 'Invalid product or release date' }, { status: 400 });
  return NextResponse.json(drop, { status: 201 });
}