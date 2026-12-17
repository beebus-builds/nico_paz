import { NextResponse } from 'next/server';
import { createRestockAlert, getRestockAlerts } from '@/lib/restock';
import { getProductById } from '@/lib/products';

export const dynamic = 'force-dynamic';

// GET: admin-only (protected in proxy.js) — everyone waiting for a restock.
export async function GET() {
  return NextResponse.json(await getRestockAlerts());
}

// POST: public — subscribe to a restock alert for an out-of-stock product.
export async function POST(request) {
  const { productId, email, lang = '' } = await request.json().catch(() => ({}));
  const clean = String(email || '').trim().toLowerCase();
  if (!productId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return NextResponse.json({ error: 'Valid productId and email are required' }, { status: 400 });
  }
  const product = await getProductById(productId);
  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  if (product.stock > 0) {
    return NextResponse.json({ error: 'Product is in stock — no alert needed' }, { status: 409 });
  }
  const alert = await createRestockAlert({ productId, email: clean, lang });
  return NextResponse.json({ success: true, duplicate: alert.duplicate === true }, { status: 201 });
}