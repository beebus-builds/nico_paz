import crypto from 'node:crypto';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { maskEmail } from './referrals.js';

// Matchday score predictions: fans lock a score before kickoff, the admin
// resolves it after the match — exact scores win a discount code.

export async function getPredictions(matchId) {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT email, score_home, score_away, result, reward_code, created_at
     FROM predictions WHERE match_id = $1 ORDER BY created_at ASC`,
    [matchId]
  );
  return rows.map((r) => ({
    fan: maskEmail(r.email),
    home: r.score_home,
    away: r.score_away,
    result: r.result,
    code: r.reward_code,
    createdAt: r.created_at,
  }));
}

export async function submitPrediction({ matchId, email, home, away }) {
  await initSchema();
  const clean = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { error: 'invalidEmail' };
  const h = Number(home);
  const a = Number(away);
  if (!Number.isInteger(h) || !Number.isInteger(a) || h < 0 || a < 0 || h > 20 || a > 20) {
    return { error: 'invalidScore' };
  }
  const { rows } = await pool.query('SELECT kickoff FROM matches WHERE id = $1', [matchId]);
  if (!rows[0]) return { error: 'notFound' };
  // Predictions lock at kickoff.
  if (new Date(rows[0].kickoff).getTime() <= Date.now()) return { error: 'locked' };

  const { rows: existing } = await pool.query(
    'SELECT id FROM predictions WHERE match_id = $1 AND email = $2',
    [matchId, clean]
  );
  await pool.query(
    `INSERT INTO predictions (id, match_id, email, score_home, score_away) VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (match_id, email) DO UPDATE SET score_home = $4, score_away = $5`,
    [uuidv4(), matchId, clean, h, a]
  );
  const { rows: count } = await pool.query(
    'SELECT COUNT(*)::int AS n FROM predictions WHERE match_id = $1',
    [matchId]
  );
  return { success: true, isNew: !existing[0], total: count[0].n };
}

/** Admin: set the final score, grade every prediction, award exact-score codes. */
export async function resolvePredictions(matchId, finalHome, finalAway) {
  await initSchema();
  const fh = Number(finalHome);
  const fa = Number(finalAway);
  if (!Number.isInteger(fh) || !Number.isInteger(fa) || fh < 0 || fa < 0 || fh > 20 || fa > 20) return null;
  const { rows: matchRows } = await pool.query('SELECT id FROM matches WHERE id = $1', [matchId]);
  if (!matchRows[0]) return null;

  const { rows: preds } = await pool.query(
    'SELECT email, score_home, score_away FROM predictions WHERE match_id = $1',
    [matchId]
  );
  const outcome = (x, y) => Math.sign(x - y);
  let exact = 0;
  for (const p of preds) {
    const isExact = p.score_home === fh && p.score_away === fa;
    const result = isExact ? 'exact' : outcome(p.score_home, p.score_away) === outcome(fh, fa) ? 'close' : 'miss';
    if (isExact) exact++;
    const code = isExact ? `PRED-${crypto.randomBytes(3).toString('hex').toUpperCase()}` : null;
    await pool.query(
      'UPDATE predictions SET result = $2, reward_code = $3 WHERE match_id = $1 AND email = $4',
      [matchId, result, code, p.email]
    );
  }
  return { total: preds.length, exact };
}