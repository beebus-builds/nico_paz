import crypto from 'node:crypto';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';

// Gift cards: purchased on /gift-cards, redeemed (partially) at checkout.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function generateCode() {
  return `GC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export async function purchaseGiftCard({ amount, buyerEmail, recipientEmail = '', message = '' }) {
  await initSchema();
  const value = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(value) || value < 5 || value > 500) return null;
  const buyer = String(buyerEmail || '').trim().toLowerCase();
  if (!EMAIL_RE.test(buyer)) return null;

  let code = generateCode();
  for (let i = 0; i < 5; i++) {
    const { rows } = await pool.query('SELECT 1 FROM gift_cards WHERE code = $1', [code]);
    if (!rows.length) break;
    code = generateCode();
  }

  const card = {
    id: uuidv4(),
    code,
    amount: value,
    balance: value,
    buyerEmail: buyer,
    recipientEmail: String(recipientEmail || '').trim().toLowerCase(),
    message: String(message || '').trim().slice(0, 300),
    expiresAt: new Date(Date.now() + YEAR_MS).toISOString(),
  };
  await pool.query(
    `INSERT INTO gift_cards (id, code, amount, balance, buyer_email, recipient_email, message, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [card.id, card.code, card.amount, card.balance, card.buyerEmail, card.recipientEmail, card.message, card.expiresAt]
  );
  return card;
}

// Public validation — returns money fields only, never buyer/recipient data.
export async function validateGiftCard(code) {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT code, amount, balance, expires_at, voided FROM gift_cards WHERE code = $1`,
    [String(code || '').trim().toUpperCase()]
  );
  const r = rows[0];
  if (!r) return { valid: false, reason: 'notFound' };
  if (r.voided) return { valid: false, reason: 'voided' };
  if (r.expires_at && new Date(r.expires_at) < new Date()) return { valid: false, reason: 'expired', expiresAt: r.expires_at };
  if (Number(r.balance) <= 0) return { valid: false, reason: 'redeemed' };
  return {
    valid: true,
    code: r.code,
    amount: Number(r.amount),
    balance: Number(r.balance),
    expiresAt: r.expires_at,
  };
}

// Atomic redemption: deducts up to `amount` from the balance.
// Returns the new balance, or null when the card can't cover it.
export async function redeemGiftCard(code, amount) {
  await initSchema();
  const value = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(value) || value <= 0) return null;
  const { rows } = await pool.query(
    `UPDATE gift_cards SET balance = balance - $2
     WHERE code = $1 AND voided = FALSE AND balance >= $2
       AND (expires_at IS NULL OR expires_at > NOW())
     RETURNING balance`,
    [String(code || '').trim().toUpperCase(), value]
  );
  return rows[0] ? Number(rows[0].balance) : null;
}

export async function listGiftCards() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM gift_cards ORDER BY created_at DESC');
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    amount: Number(r.amount),
    balance: Number(r.balance),
    buyerEmail: r.buyer_email || '',
    recipientEmail: r.recipient_email || '',
    message: r.message || '',
    expiresAt: r.expires_at,
    voided: r.voided === true,
    createdAt: r.created_at,
    status: r.voided ? 'void' : Number(r.balance) <= 0 ? 'redeemed' : r.expires_at && new Date(r.expires_at) < new Date() ? 'expired' : 'active',
  }));
}

export async function setGiftCardVoided(id, voided) {
  await initSchema();
  const { rows } = await pool.query(
    'UPDATE gift_cards SET voided = $2 WHERE id = $1 RETURNING *',
    [id, voided === true]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return { id: r.id, code: r.code, voided: r.voided === true };
}

export async function deleteGiftCard(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM gift_cards WHERE id = $1', [id]);
  return res.rowCount > 0;
}