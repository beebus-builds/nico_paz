import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';
import { getOrders, createOrder, updateOrderStatus, deleteOrder } from '@/lib/products';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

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

// Admin only (protected in proxy.js) — update order status.
export async function PUT(request) {
  const { id, status } = await request.json().catch(() => ({}));
  if (!id || !STATUSES.includes(status)) {
    return NextResponse.json({ error: 'Valid id and status required' }, { status: 400 });
  }
  const updated = await updateOrderStatus(id, status);
  if (!updated) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return NextResponse.json(updated);
}

// Admin only (protected in proxy.js) — delete an order.
export async function DELETE(request) {
  const id = new URL(request.url).searchParams.get('id');
  if (!id || !(await deleteOrder(id))) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
