import { NextResponse } from 'next/server';
import { pool, initSchema } from '@/lib/db';
import { maskEmail } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

// GET: admin-only (protected in proxy.js) — everything the dashboard needs
// to run the business, aggregated in one round trip.
export async function GET() {
  await initSchema();

  const [revenue, statusRows, daily, topProducts, leadSources, loyalty, refStatus, topReferrers, gifts, matches, preds, drops, photos, certs, cities, coupons, pushSubs] =
    await Promise.all([
      pool.query(`SELECT COALESCE(SUM(total),0)::float AS revenue, COUNT(*)::int AS orders FROM orders WHERE status <> 'cancelled'`),
      pool.query(`SELECT status, COUNT(*)::int AS n FROM orders GROUP BY status`),
      pool.query(`
        SELECT to_char(created_at, 'YYYY-MM-DD') AS day, COALESCE(SUM(total),0)::float AS revenue
        FROM orders WHERE status <> 'cancelled' AND created_at >= NOW() - INTERVAL '14 days'
        GROUP BY 1 ORDER BY 1`),
      pool.query(`
        SELECT item->>'title' AS title,
               SUM((item->>'quantity')::int)::int AS qty,
               SUM((item->>'quantity')::int * (item->>'price')::numeric)::float AS revenue
        FROM orders, jsonb_array_elements(items) AS item
        WHERE status <> 'cancelled'
        GROUP BY 1 ORDER BY qty DESC LIMIT 5`),
      pool.query(`SELECT COALESCE(NULLIF(source,''),'(direct)') AS source, COUNT(*)::int AS n FROM leads GROUP BY 1 ORDER BY n DESC LIMIT 8`),
      pool.query(`SELECT COUNT(*)::int AS members, COALESCE(SUM(points),0)::int AS points FROM loyalty`),
      pool.query(`SELECT status, COUNT(*)::int AS n FROM referrals WHERE referred_email IS NOT NULL GROUP BY status`),
      pool.query(`
        SELECT referrer_email, COUNT(*) FILTER (WHERE status = 'ordered')::int AS orders
        FROM referrals WHERE referred_email IS NOT NULL
        GROUP BY referrer_email ORDER BY orders DESC LIMIT 5`),
      pool.query(`
        SELECT COUNT(*)::int AS cards, COALESCE(SUM(amount),0)::float AS issued, COALESCE(SUM(amount - balance),0)::float AS redeemed
        FROM gift_cards WHERE NOT voided`),
      pool.query(`SELECT COUNT(*) FILTER (WHERE kickoff >= NOW())::int AS upcoming, COUNT(*)::int AS total FROM matches`),
      pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE result = 'exact')::int AS exact FROM predictions`),
      pool.query(`SELECT (SELECT COUNT(*)::int FROM drops) AS drops, (SELECT COUNT(*)::int FROM drop_waitlist) AS waitlist`),
      pool.query(`
        SELECT COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
               COUNT(*) FILTER (WHERE status = 'approved')::int AS approved
        FROM fan_photos`),
      pool.query(`SELECT COUNT(*) FILTER (WHERE status = 'active')::int AS active, COUNT(*)::int AS total FROM certificates`),
      pool.query(`
        SELECT TRIM(customer->>'city') AS city, COUNT(*)::int AS orders
        FROM orders WHERE TRIM(COALESCE(customer->>'city','')) <> ''
        GROUP BY 1 ORDER BY orders DESC LIMIT 5`),
      pool.query(`SELECT COUNT(*)::int AS n FROM orders WHERE customer->>'coupon' IS NOT NULL`),
      pool.query(`SELECT COUNT(*)::int AS n FROM push_subscriptions`),
    ]);

  const statuses = Object.fromEntries(statusRows.rows.map((r) => [r.status, r.n]));
  const refByStatus = Object.fromEntries(refStatus.rows.map((r) => [r.status, r.n]));

  return NextResponse.json({
    revenue: revenue.rows[0].revenue,
    orders: revenue.rows[0].orders,
    statuses,
    daily: daily.rows,
    topProducts: topProducts.rows,
    leadSources: leadSources.rows,
    loyalty: loyalty.rows[0],
    referrals: { signedUp: refByStatus.signed_up || 0, ordered: refByStatus.ordered || 0 },
    topReferrers: topReferrers.rows.map((r) => ({ fan: maskEmail(r.referrer_email), orders: r.orders })),
    giftCards: gifts.rows[0],
    matches: matches.rows[0],
    predictions: preds.rows[0],
    drops: drops.rows[0],
    photos: photos.rows[0],
    certificates: certs.rows[0],
    topCities: cities.rows,
    couponRedemptions: coupons.rows[0].n,
    pushSubscribers: pushSubs.rows[0].n,
  });
}