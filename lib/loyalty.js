import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

// La Cancha 10 — loyalty tiers. 1 point per $1 spent (awarded in createOrder).
export const TIERS = [
  { key: 'barrio', min: 0 },
  { key: 'cancha', min: 100 },
  { key: 'club', min: 300 },
  { key: 'idolo', min: 700 },
];

export function tierFor(points) {
  let tier = TIERS[0];
  for (const t of TIERS) if (points >= t.min) tier = t;
  return tier;
}

export function nextTier(points) {
  return TIERS.find((t) => t.min > points) || null;
}

export async function getLoyalty(email) {
  await initSchema();
  const clean = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return null;
  const { rows } = await pool.query('SELECT points FROM loyalty WHERE email = $1', [clean]);
  const points = rows[0]?.points || 0;
  return {
    email: clean,
    points,
    tier: tierFor(points).key,
    next: nextTier(points)?.key || null,
    nextMin: nextTier(points)?.min ?? null,
    member: Boolean(rows[0]),
  };
}

export async function addPoints(email, points) {
  await initSchema();
  const clean = String(email || '').trim().toLowerCase();
  const amount = Math.round(Number(points) || 0);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || amount === 0) return null;
  await pool.query(
    `INSERT INTO loyalty (id, email, points) VALUES ($1,$2,$3)
     ON CONFLICT (email) DO UPDATE SET points = loyalty.points + $3, updated_at = NOW()`,
    [uuidv4(), clean, amount]
  );
  return getLoyalty(clean);
}