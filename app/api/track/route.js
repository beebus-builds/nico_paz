import { NextResponse } from 'next/server';
import { pool, initSchema } from '@/lib/db';

export const dynamic = 'force-dynamic';

// POST: public order tracking — order number + email must both match.
// Returns status + items only; never returns address, GPS or contact data.
export async function POST(request) {
  const { order = '', email = '' } = await request.json().catch(() => ({}));
  const prefix = String(order).trim().replace(/^#/, '');
  const cleanEmail = String(email).trim().toLowerCase();

  if (prefix.length < 6 || !/^[0-9a-f]+$/i.test(prefix)) {
    return NextResponse.json({ error: 'orderNotFound' }, { status: 404 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return NextResponse.json({ error: 'invalidEmail' }, { status: 400 });
  }

  await initSchema();
  const { rows } = await pool.query(
    `SELECT id, items, total, status, created_at
     FROM orders
     WHERE id ILIKE $1 AND LOWER(customer->>'email') = $2
     ORDER BY created_at DESC LIMIT 1`,
    [`${prefix}%`, cleanEmail]
  );
  if (!rows[0]) return NextResponse.json({ error: 'orderNotFound' }, { status: 404 });

  const o = rows[0];
  return NextResponse.json({
    id: o.id.slice(0, 8),
    status: o.status,
    createdAt: o.created_at,
    total: Number(o.total),
    items: (Array.isArray(o.items) ? o.items : []).map((i) => ({
      title: i.title,
      quantity: i.quantity,
      price: Number(i.price),
    })),
  });
}