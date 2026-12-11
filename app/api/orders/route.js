import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';
import { getOrders, createOrder } from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getOrders());
}

export async function POST(request) {
  const { items, customer, total, cartId } = await request.json().catch(() => ({}));
  if (!items?.length || !customer || !total) {
    return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
  }
  const order = await createOrder({ items, customer, total: Number(total) });

  if (cartId) {
    const client = await pool.connect();
    try {
      await initDb();
      await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    } catch (err) {
      console.error('Cart clear after order error:', err);
    } finally {
      client.release();
    }
  }

  return NextResponse.json(order, { status: 201 });
}
