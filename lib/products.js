import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import { pool, initSchema } from './db.js';
import { getDoc, deleteDoc } from './docStore.js';
import { getRestockAlerts, deleteAlertsForProduct } from './restock.js';
import { sendRestockNotification } from './email.js';
import { addPoints } from './loyalty.js';

function rowToProduct(r) {
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle || '',
    price: Number(r.price),
    image: r.image || '',
    category: r.category || 'General',
    description: r.description || '',
    stock: r.stock,
    featured: r.featured === true,
    personalizable: r.personalizable === true,
  };
}

async function insertProduct(p, createdAt) {
  await pool.query(
    `INSERT INTO products (id, title, subtitle, price, image, category, description, stock, featured, personalizable, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, $11) ON CONFLICT (id) DO NOTHING`,
    [p.id, p.title, p.subtitle || '', p.price, p.image || '', p.category || 'General', p.description || '', p.stock, p.featured === true, p.personalizable === true, createdAt || new Date()]
  );
}

async function migrateLegacyProducts() {
  const legacy = await getDoc('catalog', 'products');
  if (Array.isArray(legacy) && legacy.length) {
    const base = Date.now() - legacy.length * 1000;
    for (let i = 0; i < legacy.length; i++) {
      await insertProduct(legacy[i], new Date(base + i * 1000));
    }
    await deleteDoc('catalog', 'products');
    return true;
  }
  return false;
}

function seedFromFile() {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'data', 'products.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getProducts() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM products ORDER BY created_at ASC, id ASC');
  if (rows.length) return rows.map(rowToProduct);

  if (await migrateLegacyProducts()) {
    const again = await pool.query('SELECT * FROM products ORDER BY created_at ASC, id ASC');
    if (again.rows.length) return again.rows.map(rowToProduct);
  }

  const seed = seedFromFile();
  const base = Date.now() - seed.length * 1000;
  for (let i = 0; i < seed.length; i++) {
    await insertProduct({ id: seed[i].id || uuidv4(), ...seed[i] }, new Date(base + i * 1000));
  }
  const seeded = await pool.query('SELECT * FROM products ORDER BY created_at ASC, id ASC');
  return seeded.rows.map(rowToProduct);
}

export async function getProductById(id) {
  return (await getProducts()).find((p) => p.id === id) || null;
}

export async function createProduct(data) {
  await initSchema();
  const product = {
    id: uuidv4(),
    title: data.title,
    subtitle: data.subtitle || '',
    price: Number(data.price),
    image: data.image || '',
    category: data.category || 'General',
    description: data.description || '',
    stock: Number(data.stock) || 0,
    featured: data.featured === true,
    personalizable: data.personalizable === true,
  };
  await insertProduct(product);
  return product;
}

export async function updateProduct(id, data) {
  await initSchema();
  const existing = await getProductById(id);
  if (!existing) return null;
  const merged = { ...existing, ...data, id };
  const newStock = Number(merged.stock) || 0;
  await pool.query(
    `UPDATE products SET title=$2, subtitle=$3, price=$4, image=$5, category=$6, description=$7, stock=$8, featured=$9, personalizable=$10, updated_at=NOW() WHERE id=$1`,
    [id, merged.title, merged.subtitle || '', Number(merged.price), merged.image || '', merged.category || 'General', merged.description || '', newStock, merged.featured === true, merged.personalizable === true]
  );

  // Restock alert: 0 → in-stock notifies every subscriber (fire-and-forget,
  // never blocks the admin save).
  if (Number(existing.stock) === 0 && newStock > 0) {
    const product = { ...merged, stock: newStock };
    getRestockAlerts(id)
      .then(async (alerts) => {
        if (!alerts.length) return;
        await deleteAlertsForProduct(id);
        await Promise.allSettled(alerts.map((a) => sendRestockNotification({ to: a.email, product, lang: a.lang })));
      })
      .catch((err) => console.error('Restock notifications failed:', err.message));
  }

  return { ...merged, price: Number(merged.price), stock: newStock };
}

export async function deleteProduct(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM products WHERE id = $1', [id]);
  return res.rowCount > 0;
}

// --- Orders (relational; migrates legacy doc on first read) ---

export async function getOrders() {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM orders ORDER BY created_at ASC, id ASC');
  if (rows.length) {
    return rows.map((r) => ({ id: r.id, createdAt: r.created_at, items: r.items, customer: r.customer, total: Number(r.total), status: r.status }));
  }
  const legacy = await getDoc('orders', 'orders');
  if (Array.isArray(legacy) && legacy.length) {
    for (const o of legacy) await insertOrderRow(o);
    await deleteDoc('orders', 'orders');
    return getOrders();
  }
  return [];
}

async function insertOrderRow(o) {
  await pool.query(
    `INSERT INTO orders (id, items, customer, total, status, created_at) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING`,
    [o.id, JSON.stringify(o.items || []), JSON.stringify(o.customer || {}), Number(o.total) || 0, o.status || 'pending', o.createdAt || new Date()]
  );
}

export async function updateOrderStatus(id, status) {
  await initSchema();
  const { rows } = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
  if (!rows[0]) return null;
  await pool.query('UPDATE orders SET status = $2 WHERE id = $1', [id, status]);
  const r = rows[0];
  return { id: r.id, createdAt: r.created_at, items: r.items, customer: r.customer, total: Number(r.total), status };
}

export async function deleteOrder(id) {
  await initSchema();
  const res = await pool.query('DELETE FROM orders WHERE id = $1', [id]);
  return res.rowCount > 0;
}

export async function createOrder(order) {
  await initSchema();
  const newOrder = { id: uuidv4(), createdAt: new Date().toISOString(), status: 'pending', ...order };
  await insertOrderRow(newOrder);

  // La Cancha 10 loyalty: 1 pt per $1 (fire-and-forget, never blocks checkout).
  const loyaltyEmail = newOrder.customer?.email;
  if (loyaltyEmail) {
    addPoints(loyaltyEmail, Math.floor(Number(newOrder.total) || 0)).catch(() => {});
  }

  return newOrder;
}
