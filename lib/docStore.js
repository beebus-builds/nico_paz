import { pool } from './db.js';

let initPromise = null;

export async function initStore() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS store_docs (
            kind TEXT NOT NULL,
            id TEXT NOT NULL,
            data JSONB NOT NULL,
            updated_at TIMESTAMP DEFAULT NOW(),
            PRIMARY KEY (kind, id)
          );
        `);
      } catch (err) {
        // Concurrent workers may race CREATE TABLE; treat duplicate-type as success.
        if (err.code !== '23505') throw err;
      }
    })();
  }
  return initPromise;
}

export async function getDoc(kind, id) {
  await initStore();
  const res = await pool.query('SELECT data FROM store_docs WHERE kind = $1 AND id = $2', [kind, id]);
  return res.rows[0]?.data ?? null;
}

export async function deleteDoc(kind, id) {
  await initStore();
  await pool.query('DELETE FROM store_docs WHERE kind = $1 AND id = $2', [kind, id]);
}

export async function putDoc(kind, id, data) {
  await initStore();
  await pool.query(
    `INSERT INTO store_docs (kind, id, data, updated_at) VALUES ($1, $2, $3, NOW())
     ON CONFLICT (kind, id) DO UPDATE SET data = $3, updated_at = NOW()`,
    [kind, id, JSON.stringify(data)]
  );
  return data;
}
