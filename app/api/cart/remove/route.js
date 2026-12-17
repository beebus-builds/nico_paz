import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { cartId, lineKey, productId } = await request.json().catch(() => ({}));
  const key = lineKey || productId;
  if (!cartId || !key) {
    return NextResponse.json({ error: 'cartId and lineKey required' }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await initDb();
    await client.query('DELETE FROM cart_items WHERE cart_id = $1 AND line_key = $2', [cartId, key]);
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [cartId]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Cart remove error:', err);
    return NextResponse.json({ error: 'Failed to remove from cart' }, { status: 500 });
  } finally {
    client.release();
  }
}