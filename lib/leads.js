import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

export async function getLeads() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM leads ORDER BY created_at DESC, id DESC');
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    source: r.source || '',
    lang: r.lang || '',
    createdAt: r.created_at,
  }));
}

export async function createLead({ email, source = '', lang = '' }) {
  await initSchema();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const { rows: existing } = await pool.query('SELECT id FROM leads WHERE email = $1 AND source = $2', [cleanEmail, source]);
  if (existing[0]) return { id: existing[0].id, email: cleanEmail, source, lang, duplicate: true };

  const lead = { id: uuidv4(), email: cleanEmail, source, lang };
  await pool.query(
    'INSERT INTO leads (id, email, source, lang) VALUES ($1, $2, $3, $4) ON CONFLICT (email, source) DO NOTHING',
    [lead.id, lead.email, lead.source, lead.lang]
  );
  return lead;
}
