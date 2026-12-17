import { NextResponse } from 'next/server';
import { pool, initDb } from '@/lib/db';
import { getProducts } from '@/lib/products';
import { personalizedPrice } from '@/lib/personalization';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const cartId =
    request.headers.get('x-cart-id') ||
    new URL(request.url).searchParams.get('cartId');
  if (!cartId) {
    return NextResponse.json({ error: 'cartId required' }, { status: 400 });
  }
  const client = await pool.connect();
  try {
    await initDb();
    await client.query('INSERT INTO carts (id) VALUES ($1) ON CONFLICT (id) DO NOTHING', [cartId]);
    const result = await client.query(
      'SELECT product_id, quantity, line_key, personalization, bundle_id, bundle_percent FROM cart_items WHERE cart_id = $1',
      [cartId]
    );
    const products = await getProducts();
    const items = result.rows
      .map((row) => {
        const product = products.find((p) => p.id === row.product_id);
        if (!product) return null;
        const personalization =
          row.personalization && typeof row.personalization === 'object' && row.personalization.name
            ? row.personalization
            : null;
        const bundlePercent = Math.max(0, Math.min(90, Number(row.bundle_percent) || 0));
        const unit = personalizedPrice(product, personalization);
        return {
          ...product,
          quantity: row.quantity,
          lineKey: row.line_key || row.product_id,
          personalization,
          bundleId: row.bundle_id || null,
          bundlePercent,
          price: Math.round(unit * (1 - bundlePercent / 100) * 100) / 100,
        };
      })
      .filter(Boolean);
    return NextResponse.json({ items });
  } catch (err) {
    console.error('Cart fetch error:', err);
    return NextResponse.json({ error: 'Failed to load cart' }, { status: 500 });
  } finally {
    client.release();
  }
}