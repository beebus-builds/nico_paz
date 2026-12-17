import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';
import { getBundles } from '@/lib/bundles';

export const dynamic = 'force-dynamic';

// POST: public — add every item of a bundle to the cart, each line carrying
// the bundle discount. Line keys keep bundle lines separate from plain ones.
export async function POST(request) {
  const { cartId, bundleId, quantity = 1 } = await request.json().catch(() => ({}));
  if (!cartId || !bundleId) {
    return NextResponse.json({ error: 'cartId and bundleId required' }, { status: 400 });
  }
  const qty = Math.max(1, Math.min(20, Number(quantity) || 1));

  const bundles = await getBundles();
  const bundle = bundles.find((b) => b.id === bundleId);
  if (!bundle || bundle.items.length < 2) {
    return NextResponse.json({ error: 'Bundle not found or empty' }, { status: 404 });
  }

  const client = await pool.connect();
  try {
    await initDb();
    await client.query('INSERT INTO carts (id) VALUES ($1) ON CONFLICT (id) DO NOTHING', [cartId]);
    for (const item of bundle.items) {
      const lineKey = `${item.id}:bundle:${bundle.slug}`;
      await client.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity, line_key, bundle_id, bundle_percent)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (cart_id, line_key) DO UPDATE SET quantity = cart_items.quantity + $3`,
        [cartId, item.id, qty, lineKey, bundle.id, bundle.discountPercent]
      );
    }
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [cartId]);
    return NextResponse.json({ success: true, items: bundle.items.length });
  } catch (err) {
    console.error('Cart add-bundle error:', err);
    return NextResponse.json({ error: 'Failed to add bundle to cart' }, { status: 500 });
  } finally {
    client.release();
  }
}