import { createRequire } from 'node:module';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

// web-push is CommonJS — require it directly for reliable interop.
const require = createRequire(import.meta.url);
const webpush = require('web-push');

// Web Push delivery for the PWA. Enabled when VAPID keys are configured
// (scripts/generate-vapid.mjs writes them to .env / Vercel env vars).

export function pushEnabled() {
  return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export function vapidPublicKey() {
  return pushEnabled() ? process.env.VAPID_PUBLIC_KEY : null;
}

function configure() {
  if (!pushEnabled()) return false;
  webpush.setVapidDetails('mailto:tienda@nicopaz.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  return true;
}

export async function saveSubscription({ endpoint, p256dh, auth, lang = '' }) {
  await initSchema();
  if (!endpoint || !p256dh || !auth) return null;
  await pool.query(
    `INSERT INTO push_subscriptions (id, endpoint, p256dh, auth, lang) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (endpoint) DO UPDATE SET p256dh = $3, auth = $4, lang = $5`,
    [uuidv4(), endpoint, p256dh, auth, lang === 'en' ? 'en' : 'es']
  );
  return { success: true };
}

export async function removeSubscription(endpoint) {
  await initSchema();
  const res = await pool.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [endpoint]);
  return res.rowCount > 0;
}

export async function countSubscriptions() {
  await initSchema();
  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM push_subscriptions');
  return rows[0].n;
}

/** Broadcast a push. lang: 'all' | 'en' | 'es'. Prunes dead endpoints. */
export async function sendPush({ title, body, lang = 'all', url = '' }) {
  if (!configure()) return { error: 'Push is not configured (missing VAPID keys)' };
  const params = lang === 'en' || lang === 'es' ? [lang] : [];
  const { rows } = await pool.query(
    `SELECT * FROM push_subscriptions ${params.length ? 'WHERE lang = $1' : ''}`,
    params
  );
  if (!rows.length) return { sent: 0, failed: 0, total: 0 };

  const payload = JSON.stringify({ title, body, url });
  let sent = 0;
  let failed = 0;
  await Promise.all(
    rows.map(async (r) => {
      try {
        await webpush.sendNotification(
          { endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } },
          payload
        );
        sent++;
      } catch (err) {
        failed++;
        if (err.statusCode === 404 || err.statusCode === 410) {
          await pool.query('DELETE FROM push_subscriptions WHERE endpoint = $1', [r.endpoint]).catch(() => {});
        }
      }
    })
  );
  return { sent, failed, total: rows.length };
}