import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { getDoc, deleteDoc } from './docStore.js';

function rowToMessage(r) {
  return {
    id: r.id,
    name: r.name || '',
    email: r.email || '',
    subject: r.subject || '',
    message: r.message || '',
    lang: r.lang || '',
    read: r.is_read === true,
    createdAt: r.created_at,
  };
}

async function insertMessageRow(m) {
  await pool.query(
    `INSERT INTO messages (id, name, email, subject, message, lang, is_read, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
    [m.id, m.name || '', m.email || '', m.subject || '', m.message || '', m.lang || '', m.read === true, m.createdAt || new Date()]
  );
}

export async function getMessages() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM messages ORDER BY created_at DESC, id DESC');
  if (rows.length) return rows.map(rowToMessage);

  const legacy = await getDoc('inbox', 'messages');
  if (Array.isArray(legacy) && legacy.length) {
    for (const m of legacy) await insertMessageRow(m);
    await deleteDoc('inbox', 'messages');
    const again = await pool.query('SELECT * FROM messages ORDER BY created_at DESC, id DESC');
    return again.rows.map(rowToMessage);
  }
  return [];
}

export async function createMessage(data) {
  await initSchema();
  const message = {
    id: uuidv4(),
    name: data.name || '',
    email: data.email || '',
    subject: data.subject || '',
    message: data.message || '',
    lang: data.lang || '',
    createdAt: new Date().toISOString(),
    read: false,
  };
  await insertMessageRow(message);
  return message;
}
