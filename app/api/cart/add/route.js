import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { cartId, productId, quantity = 1 } = await request.json().catch(() => ({}));
  if (!cartId || !productId) {
    return NextResponse.json({ error: 'cartId and productId required' }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await initDb();
    await client.query('INSERT INTO carts (id) VALUES ($1) ON CONFLICT (id) DO NOTHING', [cartId]);
    await client.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = cart_items.quantity + $3`,
      [cartId, productId, quantity]
    );
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [cartId]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Cart add error:', err);
    return NextResponse.json({ error: 'Failed to add to cart' }, { status: 500 });
  } finally {
    client.release();
  }
}
