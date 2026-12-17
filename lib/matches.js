import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

// A match is "matchday" from kickoff until 2.5h after (full-time + celebration window).
const MATCHDAY_MS = 2.5 * 60 * 60 * 1000;

export function matchPhase(kickoff, now = Date.now()) {
  const k = new Date(kickoff).getTime();
  if (!Number.isFinite(k)) return 'past';
  if (now < k) return 'upcoming';
  if (now <= k + MATCHDAY_MS) return 'matchday';
  return 'past';
}

function rowToMatch(r) {
  return {
    id: r.id,
    opponent: r.opponent || '',
    competition: r.competition || '',
    kickoff: r.kickoff ? new Date(r.kickoff).toISOString() : '',
    venue: r.venue || '',
    city: r.city || '',
    homeAway: ['home', 'away', 'neutral'].includes(r.home_away) ? r.home_away : 'home',
    discountCode: r.discount_code || '',
    discountPercent: Number(r.discount_percent) || 0,
    phase: matchPhase(r.kickoff),
    createdAt: r.created_at,
  };
}

export async function getAllMatches() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM matches ORDER BY kickoff ASC, created_at ASC');
  return rows.map(rowToMatch);
}

export async function getMatchById(id) {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM matches WHERE id = $1', [id]);
  return rows[0] ? rowToMatch(rows[0]) : null;
}

function normalizeInput(data, existing) {
  const percent = Math.max(0, Math.min(100, Math.round(Number(data.discountPercent) || 0)));
  return {
    id: existing?.id || uuidv4(),
    opponent: String(data.opponent ?? existing?.opponent ?? '').trim(),
    competition: String(data.competition ?? existing?.competition ?? '').trim(),
    kickoff: data.kickoff ? new Date(data.kickoff).toISOString() : existing?.kickoff,
    venue: String(data.venue ?? existing?.venue ?? '').trim(),
    city: String(data.city ?? existing?.city ?? '').trim(),
    homeAway: ['home', 'away', 'neutral'].includes(data.homeAway) ? data.homeAway : (existing?.homeAway || 'home'),
    discountCode: String(data.discountCode ?? existing?.discountCode ?? '').trim().toUpperCase(),
    discountPercent: data.discountPercent === undefined ? (existing?.discountPercent ?? 0) : percent,
  };
}

export async function createMatch(data) {
  await initSchema();
  const match = normalizeInput(data, null);
  if (!match.opponent || !match.kickoff) return null;
  await pool.query(
    `INSERT INTO matches (id, opponent, competition, kickoff, venue, city, home_away, discount_code, discount_percent)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [match.id, match.opponent, match.competition, match.kickoff, match.venue, match.city, match.homeAway, match.discountCode, match.discountPercent]
  );
  return { ...match, phase: matchPhase(match.kickoff) };
}

export async function updateMatch(id, data) {
  await initSchema();
  const existing = await getMatchById(id);
  if (!existing) return null;
  const merged = normalizeInput({ ...existing, ...data }, existing);
  if (!merged.opponent || !merged.kickoff) return null;
  await pool.query(
    `UPDATE matches SET opponent=$2, competition=$3, kickoff=$4, venue=$5, city=$6, home_away=$7, discount_code=$8, discount_percent=$9, updated_at=NOW() WHERE id=$1`,
    [id, merged.opponent, merged.competition, merged.kickoff, merged.venue, merged.city, merged.homeAway, merged.discountCode, merged.discountPercent]
  );
  return { ...merged, phase: matchPhase(merged.kickoff) };
}

export async function deleteMatch(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM matches WHERE id = $1', [id]);
  return res.rowCount > 0;
}