import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';
import { getOrders, createOrder, updateOrderStatus, deleteOrder } from '@/lib/products';
import { attributeReferral } from '@/lib/referrals';
import { redeemGiftCard } from '@/lib/giftcards';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getOrders());
}

export async function POST(request) {
  const { items, customer, total, cartId, ref = '', giftCard = null } = await request.json().catch(() => ({}));
  if (!items?.length || !customer || !total) {
    return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
  }

  // Gift card redemption is validated + deducted atomically BEFORE the order
  // exists, so an invalid/expired/under-funded card can never slip through.
  if (giftCard?.code) {
    const remaining = await redeemGiftCard(giftCard.code, Number(giftCard.applied) || 0);
    if (remaining === null) {
      return NextResponse.json({ error: 'Gift card invalid, expired or insufficient balance' }, { status: 400 });
    }
  }

  const order = await createOrder({ items, customer, total: Number(total) });

  // Referral attribution — fire-and-forget (rewards loyalty points on first order).
  if (ref && customer?.email) {
    attributeReferral({ code: ref, referredEmail: customer.email, type: 'order' }).catch(() => {});
  }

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
