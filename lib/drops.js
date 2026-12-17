import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { getProducts, getProductById } from './products.js';
import { sendDropNotification } from './email.js';

// Limited drops: a product locked behind a countdown until release_at,
// with an early-access waitlist. Phase is derived (no cron needed):
// scheduled → live (48h window) → ended.
const LIVE_WINDOW_MS = 48 * 60 * 60 * 1000;

export function dropPhase(releaseAt, now = Date.now()) {
  const r = new Date(releaseAt).getTime();
  if (!Number.isFinite(r)) return 'ended';
  if (now < r) return 'scheduled';
  if (now <= r + LIVE_WINDOW_MS) return 'live';
  return 'ended';
}

export async function listDrops() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM drops ORDER BY release_at ASC');
  if (!rows.length) return [];
  const products = await getProducts();
  const { rows: counts } = await pool.query(
    `SELECT drop_id, COUNT(*)::int AS total, COUNT(*) FILTER (WHERE notified)::int AS notified
     FROM drop_waitlist GROUP BY drop_id`
  );
  const countMap = Object.fromEntries(counts.rows.map((r) => [r.drop_id, r]));
  return rows.map((r) => {
    const product = products.find((p) => p.id === r.product_id);
    return {
      id: r.id,
      productId: r.product_id,
      product: product
        ? { id: product.id, title: product.title, image: product.image, price: product.price, stock: product.stock }
        : null,
      releaseAt: new Date(r.release_at).toISOString(),
      note: r.note || '',
      phase: dropPhase(r.release_at),
      waitlist: countMap[r.id] || { total: 0, notified: 0 },
      createdAt: r.created_at,
    };
  });
}

export async function createDrop({ productId, releaseAt, note = '' }) {
  await initSchema();
  const product = await getProductById(productId);
  const release = releaseAt ? new Date(releaseAt) : null;
  if (!product || !release || Number.isNaN(release.getTime())) return null;
  const id = uuidv4();
  await pool.query(
    'INSERT INTO drops (id, product_id, release_at, note) VALUES ($1,$2,$3,$4)',
    [id, product.id, release.toISOString(), String(note || '').trim().slice(0, 200)]
  );
  return (await listDrops()).find((d) => d.id === id) || null;
}

export async function updateDrop(id, { releaseAt, note }) {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM drops WHERE id = $1', [id]);
  if (!rows[0]) return null;
  const release = releaseAt !== undefined && releaseAt !== '' ? new Date(releaseAt) : new Date(rows[0].release_at);
  if (Number.isNaN(release.getTime())) return null;
  const noteValue = note !== undefined ? String(note).trim().slice(0, 200) : rows[0].note;
  await pool.query('UPDATE drops SET release_at = $2, note = $3 WHERE id = $1', [id, release.toISOString(), noteValue]);
  return (await listDrops()).find((d) => d.id === id) || null;
}

export async function deleteDrop(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM drops WHERE id = $1', [id]);
  return res.rowCount > 0;
}

export async function joinDropWaitlist({ dropId, email, lang = '' }) {
  await initSchema();
  const clean = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { error: 'invalidEmail' };
  const { rows } = await pool.query('SELECT release_at FROM drops WHERE id = $1', [dropId]);
  if (!rows[0]) return { error: 'notFound' };
  if (dropPhase(rows[0].release_at) === 'ended') return { error: 'ended' };
  const { rows: existing } = await pool.query(
    'SELECT id FROM drop_waitlist WHERE drop_id = $1 AND email = $2',
    [dropId, clean]
  );
  if (existing[0]) return { duplicate: true };
  await pool.query(
    'INSERT INTO drop_waitlist (id, drop_id, email, lang) VALUES ($1,$2,$3,$4) ON CONFLICT (drop_id, email) DO NOTHING',
    [uuidv4(), dropId, clean, lang]
  );
  return { success: true };
}

/** Email everyone still pending on a drop's waitlist; marks them notified. */
export async function notifyDropWaitlist(dropId) {
  await initSchema();
  const drops = await listDrops();
  const drop = drops.find((d) => d.id === dropId);
  if (!drop) return null;
  const { rows } = await pool.query(
    'SELECT email, lang FROM drop_waitlist WHERE drop_id = $1 AND notified = FALSE',
    [dropId]
  );
  if (rows.length) {
    await Promise.allSettled(
      rows.map((r) => sendDropNotification({ to: r.email, product: drop.product, lang: r.lang, note: drop.note }))
    );
    await pool.query('UPDATE drop_waitlist SET notified = TRUE WHERE drop_id = $1 AND notified = FALSE', [dropId]);
  }
  return { sent: rows.length, waitlist: drop.waitlist.total };
}