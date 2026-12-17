import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

// Restock alerts: fans subscribe to an out-of-stock product; when the admin
// restocks it, updateProduct() notifies every subscriber and clears the list.

export async function createRestockAlert({ productId, email, lang = '' }) {
  await initSchema();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const { rows: existing } = await pool.query(
    'SELECT id FROM restock_alerts WHERE product_id = $1 AND email = $2',
    [productId, cleanEmail]
  );
  if (existing[0]) return { id: existing[0].id, duplicate: true };

  const alert = { id: uuidv4(), productId, email: cleanEmail, lang };
  await pool.query(
    'INSERT INTO restock_alerts (id, product_id, email, lang) VALUES ($1,$2,$3,$4) ON CONFLICT (product_id, email) DO NOTHING',
    [alert.id, alert.productId, alert.email, alert.lang]
  );
  return alert;
}

export async function getRestockAlerts(productId = null) {
  await initSchema();
  const { rows } = productId
    ? await pool.query('SELECT * FROM restock_alerts WHERE product_id = $1 ORDER BY created_at ASC', [productId])
    : await pool.query('SELECT * FROM restock_alerts ORDER BY created_at DESC');
  return rows.map((r) => ({
    id: r.id,
    productId: r.product_id,
    email: r.email,
    lang: r.lang || '',
    createdAt: r.created_at,
  }));
}

export async function deleteAlertsForProduct(productId) {
  await initSchema();
  const res = await pool.query('DELETE FROM restock_alerts WHERE product_id = $1', [productId]);
  return res.rowCount;
}