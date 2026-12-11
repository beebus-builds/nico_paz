import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { cartId, productId, quantity } = await request.json().catch(() => ({}));
  if (!cartId || !productId || quantity === undefined) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await initDb();
    if (quantity < 1) {
      await client.query('DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2', [cartId, productId]);
    } else {
      await client.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)
         ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = $3`,
        [cartId, productId, quantity]
      );
    }
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [cartId]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Cart update error:', err);
    return NextResponse.json({ error: 'Failed to update cart' }, { status: 500 });
  } finally {
    client.release();
  }
}
