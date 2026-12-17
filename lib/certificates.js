import crypto from 'node:crypto';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { getProductById } from './products.js';

// Public certificate code: NP-XXXXXXXXXX (10 hex chars, unambiguous enough
// for QR labels and human transcription).
function generateCode() {
  return `NP-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
}

function rowToCert(r, productTitle) {
  return {
    id: r.id,
    code: r.code,
    productId: r.product_id,
    productTitle: productTitle ?? undefined,
    serial: r.serial || '',
    signedBy: r.signed_by || 'Nico Paz',
    event: r.event || '',
    eventDate: r.event_date || '',
    note: r.note || '',
    status: r.status === 'revoked' ? 'revoked' : 'active',
    createdAt: r.created_at,
  };
}

export async function listCertificates() {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT c.*, p.title AS product_title
     FROM certificates c LEFT JOIN products p ON p.id = c.product_id
     ORDER BY c.created_at DESC`
  );
  return rows.map((r) => rowToCert(r, r.product_title));
}

export async function getCertificateByCode(code) {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT c.*, p.title AS product_title
     FROM certificates c LEFT JOIN products p ON p.id = c.product_id
     WHERE c.code = $1`,
    [String(code || '').trim().toUpperCase()]
  );
  return rows[0] ? rowToCert(rows[0], rows[0].product_title) : null;
}

export async function getActiveCertificateForProduct(productId) {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT c.*, p.title AS product_title
     FROM certificates c LEFT JOIN products p ON p.id = c.product_id
     WHERE c.product_id = $1 AND c.status = 'active'
     ORDER BY c.created_at DESC LIMIT 1`,
    [productId]
  );
  return rows[0] ? rowToCert(rows[0], rows[0].product_title) : null;
}

export async function issueCertificate(data) {
  await initSchema();
  const product = await getProductById(data.productId);
  if (!product) return null;

  let code = generateCode();
  for (let i = 0; i < 5; i++) {
    const { rows } = await pool.query('SELECT 1 FROM certificates WHERE code = $1', [code]);
    if (!rows.length) break;
    code = generateCode();
  }

  const cert = {
    id: uuidv4(),
    code,
    productId: product.id,
    serial: String(data.serial || '').trim(),
    signedBy: String(data.signedBy || '').trim() || 'Nico Paz',
    event: String(data.event || '').trim(),
    eventDate: String(data.eventDate || '').trim(),
    note: String(data.note || '').trim(),
  };
  await pool.query(
    `INSERT INTO certificates (id, code, product_id, serial, signed_by, event, event_date, note)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [cert.id, cert.code, cert.productId, cert.serial, cert.signedBy, cert.event, cert.eventDate, cert.note]
  );
  return { ...cert, status: 'active', productTitle: product.title, createdAt: new Date() };
}

export async function setCertificateStatus(id, status) {
  await initSchema();
  if (!['active', 'revoked'].includes(status)) return null;
  const { rows } = await pool.query(
    `UPDATE certificates SET status = $2 WHERE id = $1 RETURNING *`,
    [id, status]
  );
  if (!rows[0]) return null;
  const product = await getProductById(rows[0].product_id);
  return rowToCert(rows[0], product?.title);
}

export async function deleteCertificate(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM certificates WHERE id = $1', [id]);
  return res.rowCount > 0;
}