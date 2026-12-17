import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { cartId, lineKey, productId, quantity } = await request.json().catch(() => ({}));
  const key = lineKey || productId;
  if (!cartId || !key || quantity === undefined) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await initDb();
    if (quantity < 1) {
      await client.query('DELETE FROM cart_items WHERE cart_id = $1 AND line_key = $2', [cartId, key]);
    } else {
      const updated = await client.query(
        'UPDATE cart_items SET quantity = $3 WHERE cart_id = $1 AND line_key = $2',
        [cartId, key, quantity]
      );
      if (updated.rowCount === 0 && productId) {
        // Line vanished (e.g. cleared elsewhere) — recreate it.
        await client.query(
          'INSERT INTO cart_items (cart_id, product_id, quantity, line_key) VALUES ($1, $2, $3, $4) ON CONFLICT (cart_id, line_key) DO NOTHING',
          [cartId, productId, quantity, key]
        );
      }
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