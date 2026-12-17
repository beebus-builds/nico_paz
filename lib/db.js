import { Pool } from 'pg';

const globalForPool = globalThis;

export const pool =
  globalForPool.__nicoPgPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
      process.env.DATABASE_URL &&
      process.env.DATABASE_URL.includes('sslmode=require')
        ? { rejectUnauthorized: false }
        : false,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPool.__nicoPgPool = pool;
}

let cartReady = false;

export async function initDb() {
  if (cartReady) return;
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS carts (
        id VARCHAR(255) PRIMARY KEY,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS cart_items (
        id SERIAL PRIMARY KEY,
        cart_id VARCHAR(255) REFERENCES carts(id) ON DELETE CASCADE,
        product_id VARCHAR(255) NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(cart_id, product_id)
      );
    `);
    // Personalization migration: cart lines are keyed by line_key so the same
    // jersey can appear twice with different printed names/numbers.
    try {
      await client.query(`
        ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS line_key TEXT;
        ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS personalization JSONB;
      `);
      await client.query('UPDATE cart_items SET line_key = product_id WHERE line_key IS NULL');
      await client.query('ALTER TABLE cart_items DROP CONSTRAINT IF EXISTS cart_items_cart_id_product_id_key');
      await client.query(
        'CREATE UNIQUE INDEX IF NOT EXISTS cart_items_cart_line_key_key ON cart_items (cart_id, line_key)'
      );
    } catch (err) {
      // Concurrent DDL across workers is harmless here — retry on next boot.
      console.error('cart_items personalization migration warning:', err.message);
    }
    cartReady = true;
  } finally {
    client.release();
  }
}

let schemaPromise = null;

// Relational schema for the management backend. Race-safe across workers.
export function initSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      try {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            subtitle TEXT DEFAULT '',
            price NUMERIC NOT NULL DEFAULT 0,
            image TEXT DEFAULT '',
            category TEXT DEFAULT 'General',
            description TEXT DEFAULT '',
            stock INTEGER NOT NULL DEFAULT 0,
            featured BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          );
          CREATE TABLE IF NOT EXISTS posts (
            id TEXT PRIMARY KEY,
            slug TEXT UNIQUE NOT NULL,
            title_en TEXT DEFAULT '', title_es TEXT DEFAULT '',
            excerpt_en TEXT DEFAULT '', excerpt_es TEXT DEFAULT '',
            body_en TEXT DEFAULT '', body_es TEXT DEFAULT '',
            category TEXT DEFAULT 'News',
            image TEXT DEFAULT '',
            published_at TIMESTAMPTZ DEFAULT NOW(),
            featured BOOLEAN NOT NULL DEFAULT FALSE,
            status TEXT NOT NULL DEFAULT 'published',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          );
          CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY,
            name TEXT DEFAULT '', email TEXT DEFAULT '',
            subject TEXT DEFAULT '', message TEXT DEFAULT '',
            lang TEXT DEFAULT '', is_read BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ DEFAULT NOW()
          );
          CREATE TABLE IF NOT EXISTS leads (
            id TEXT PRIMARY KEY,
            email TEXT NOT NULL,
            source TEXT DEFAULT '',
            lang TEXT DEFAULT '',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE(email, source)
          );
          CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            items JSONB NOT NULL DEFAULT '[]'::jsonb,
            customer JSONB NOT NULL DEFAULT '{}'::jsonb,
            total NUMERIC NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TIMESTAMPTZ DEFAULT NOW()
          );
          CREATE TABLE IF NOT EXISTS matches (
            id TEXT PRIMARY KEY,
            opponent TEXT NOT NULL,
            competition TEXT DEFAULT '',
            kickoff TIMESTAMPTZ NOT NULL,
            venue TEXT DEFAULT '',
            city TEXT DEFAULT '',
            home_away TEXT NOT NULL DEFAULT 'home',
            discount_code TEXT DEFAULT '',
            discount_percent INTEGER NOT NULL DEFAULT 0,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
          );
          ALTER TABLE products ADD COLUMN IF NOT EXISTS personalizable BOOLEAN NOT NULL DEFAULT FALSE;
          CREATE TABLE IF NOT EXISTS certificates (
            id TEXT PRIMARY KEY,
            code TEXT UNIQUE NOT NULL,
            product_id TEXT NOT NULL,
            serial TEXT DEFAULT '',
            signed_by TEXT DEFAULT 'Nico Paz',
            event TEXT DEFAULT '',
            event_date TEXT DEFAULT '',
            note TEXT DEFAULT '',
            status TEXT NOT NULL DEFAULT 'active',
            created_at TIMESTAMPTZ DEFAULT NOW()
          );
          CREATE TABLE IF NOT EXISTS restock_alerts (
            id TEXT PRIMARY KEY,
            product_id TEXT NOT NULL,
            email TEXT NOT NULL,
            lang TEXT DEFAULT '',
            created_at TIMESTAMPTZ DEFAULT NOW(),
            UNIQUE(product_id, email)
          );
        `);
      } catch (err) {
        if (err.code !== '23505') throw err;
      }
    })();
  }
  return schemaPromise;
}
