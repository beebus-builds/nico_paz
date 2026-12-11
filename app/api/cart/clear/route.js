import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const { cartId } = await request.json().catch(() => ({}));
  const client = await pool.connect();
  try {
    await initDb();
    await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [cartId]);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Cart clear error:', err);
    return NextResponse.json({ error: 'Failed to clear cart' }, { status: 500 });
  } finally {
    client.release();
  }
}
