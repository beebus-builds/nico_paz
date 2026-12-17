import { NextResponse } from 'next/server';
import { pool, initSchema } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET: public — anonymous, city-level fan stats aggregated from orders.
// Exact delivery pins are NEVER exposed; only the city the fan typed.
export async function GET() {
  await initSchema();
  const totals = await pool.query(
    `SELECT COUNT(*)::int AS orders, COALESCE(MIN(created_at), NOW()) AS since FROM orders`
  );
  const cities = await pool.query(
    `SELECT TRIM(customer->>'city') AS city, COUNT(*)::int AS orders
     FROM orders
     WHERE TRIM(COALESCE(customer->>'city', '')) <> ''
     GROUP BY TRIM(customer->>'city')
     ORDER BY orders DESC, city ASC
     LIMIT 12`
  );
  return NextResponse.json({
    totalOrders: totals.rows[0]?.orders || 0,
    since: totals.rows[0]?.since,
    cities: cities.rows.map((r) => ({ city: r.city, orders: r.orders })),
  });
}