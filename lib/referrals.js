import crypto from 'node:crypto';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { addPoints } from './loyalty.js';

// "Traé a un Amigo" — deterministic referral codes derived from the fan's
// email, loyalty-point rewards on sign-up/order, public leaderboard.
const REF_SALT = 'nico-paz-referral-2026';

export const REFERRER_REWARD = 50;
export const REFERRED_REWARD = 25;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function referralCodeFor(email) {
  const clean = String(email || '').trim().toLowerCase();
  return crypto.createHash('sha256').update(`np-ref|${clean}|${REF_SALT}`).digest('hex').slice(0, 8).toUpperCase();
}

export function maskEmail(email) {
  const [user, domain] = String(email || '').split('@');
  if (!domain) return '***';
  return `${(user[0] || '*').toLowerCase()}***@${domain}`;
}

export async function registerReferrer(email) {
  await initSchema();
  const clean = String(email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(clean)) return null;
  const code = referralCodeFor(clean);
  const { rows } = await pool.query(
    'SELECT id FROM referrals WHERE code = $1 AND referred_email IS NULL LIMIT 1',
    [code]
  );
  if (!rows[0]) {
    await pool.query(
      `INSERT INTO referrals (id, code, referrer_email, source, status) VALUES ($1,$2,$3,'register','registered')
       ON CONFLICT DO NOTHING`,
      [uuidv4(), code, clean]
    );
  }
  return code;
}

/**
 * Attribute a referral. Called server-side from lead capture (type 'lead')
 * and checkout (type 'order'). Awards loyalty points once per referred fan.
 */
export async function attributeReferral({ code, referredEmail, type = 'lead' }) {
  await initSchema();
  const cleanCode = String(code || '').trim().toUpperCase();
  const cleanEmail = String(referredEmail || '').trim().toLowerCase();
  if (!/^[A-Z0-9]{6,16}$/.test(cleanCode) || !EMAIL_RE.test(cleanEmail)) return null;

  const { rows } = await pool.query(
    'SELECT referrer_email FROM referrals WHERE code = $1 AND referred_email IS NULL LIMIT 1',
    [cleanCode]
  );
  const referrerEmail = rows[0]?.referrer_email;
  if (!referrerEmail || referrerEmail === cleanEmail) return null; // invalid or self-referral

  const status = type === 'order' ? 'ordered' : 'signed_up';
  const inserted = await pool.query(
    `INSERT INTO referrals (id, code, referrer_email, referred_email, source, status)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (code, referred_email) DO NOTHING`,
    [uuidv4(), cleanCode, referrerEmail, cleanEmail, type, status]
  );
  if (!inserted.rowCount) {
    await pool.query(
      `UPDATE referrals SET status = 'ordered' WHERE code = $1 AND referred_email = $2 AND status = 'signed_up'`,
      [cleanCode, cleanEmail]
    );
  }

  // One-time reward, claimed atomically on the first 'order'.
  if (type === 'order') {
    const { rows: claimed } = await pool.query(
      `UPDATE referrals SET reward_issued = TRUE
       WHERE code = $1 AND referred_email = $2 AND reward_issued = FALSE
       RETURNING id`,
      [cleanCode, cleanEmail]
    );
    if (claimed[0]) {
      await Promise.allSettled([
        addPoints(referrerEmail, REFERRER_REWARD),
        addPoints(cleanEmail, REFERRED_REWARD),
      ]);
    }
  }
  return { referrerEmail };
}

export async function getMyReferrals(email) {
  await initSchema();
  const clean = String(email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(clean)) return null;
  const code = referralCodeFor(clean);
  const { rows } = await pool.query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'signed_up')::int AS signups,
       COUNT(*) FILTER (WHERE status = 'ordered')::int AS orders
     FROM referrals WHERE referrer_email = $1 AND referred_email IS NOT NULL`,
    [clean]
  );
  return { code, signedUp: rows[0]?.signups || 0, ordered: rows[0]?.orders || 0 };
}

export async function getReferralLeaderboard() {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT referrer_email,
       COUNT(*) FILTER (WHERE status = 'ordered')::int AS orders,
       COUNT(*) FILTER (WHERE status = 'signed_up')::int AS signups
     FROM referrals WHERE referred_email IS NOT NULL
     GROUP BY referrer_email
     ORDER BY orders DESC, signups DESC, MIN(created_at) ASC
     LIMIT 10`
  );
  return rows.map((r) => ({ fan: maskEmail(r.referrer_email), orders: r.orders, signups: r.signups }));
}