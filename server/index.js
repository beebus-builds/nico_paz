require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// --- Neon PostgreSQL connection ---
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_URL &&
    process.env.DATABASE_URL.includes('sslmode=require')
      ? { rejectUnauthorized: false }
      : false,
});

// --- Database initialization ---
async function initDb() {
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
    console.log('[Neon] Database tables ready');
  } catch (err) {
    console.error('[Neon] Init error:', err.message);
  } finally {
    client.release();
  }
}

// --- Products (JSON file) ---
const DATA_DIR = path.join(__dirname, 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON(file, defaultValue) {
  try {
    if (!fs.existsSync(file)) return defaultValue;
    const raw = fs.readFileSync(file, 'utf8');
    return raw.trim() ? JSON.parse(raw) : defaultValue;
  } catch (err) {
    console.error('Read error:', err);
    return defaultValue;
  }
}

function writeJSON(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Seed products if none exist
if (!fs.existsSync(PRODUCTS_FILE)) {
  writeJSON(PRODUCTS_FILE, [
    {
      id: uuidv4(),
      title: 'Nico Paz Home Jersey — Argentina Edition',
      subtitle: 'PAZ · 10',
      price: 89.99,
      image: 'https://images.unsplash.com/photo-1574628011871-7bb3ed680c6b?w=600&auto=format&fit=crop&q=80',
      category: 'Jerseys',
      description: 'Sky blue and white striped Argentina-style jersey with PAZ 10 on the back. Breathable match fabric.',
      stock: 50,
      featured: true,
    },
    {
      id: uuidv4(),
      title: 'Nico Paz Away Jersey',
      subtitle: 'PAZ · 10',
      price: 89.99,
      image: 'https://images.unsplash.com/photo-1615246684320-36106d263034?w=600&auto=format&fit=crop&q=80',
      category: 'Jerseys',
      description: 'Lightweight away kit designed for peak performance.',
      stock: 40,
      featured: false,
    },
    {
      id: uuidv4(),
      title: 'Training Shorts',
      subtitle: 'Performance Gear',
      price: 45.00,
      image: 'https://images.unsplash.com/photo-1526675717239-c075ba7c32a3?w=600&auto=format&fit=crop&q=80',
      category: 'Apparel',
      description: 'Moisture-wicking training shorts.',
      stock: 100,
      featured: false,
    },
    {
      id: uuidv4(),
      title: 'Fan Scarf',
      subtitle: 'Merchandise',
      price: 25.00,
      image: 'https://images.unsplash.com/photo-1591254361368-60c9448f89a9?w=600&auto=format&fit=crop&q=80',
      category: 'Accessories',
      description: 'Woven supporter scarf with team colours.',
      stock: 200,
      featured: false,
    },
    {
      id: uuidv4(),
      title: 'Signed Football',
      subtitle: "Collector's Item",
      price: 199.00,
      image: 'https://images.unsplash.com/photo-1565542850-dab87a83e703?w=600&auto=format&fit=crop&q=80',
      category: 'Collectibles',
      description: 'Match ball personally signed by Nico Paz.',
      stock: 5,
      featured: true,
    },
    {
      id: uuidv4(),
      title: 'Hoodie',
      subtitle: 'Streetwear',
      price: 65.00,
      image: 'https://images.unsplash.com/photo-1556837718-82001299b19d?w=600&auto=format&fit=crop&q=80',
      category: 'Apparel',
      description: 'Premium cotton hoodie with embroidered logo.',
      stock: 60,
      featured: false,
    },
  ]);
}

if (!fs.existsSync(ORDERS_FILE)) {
  writeJSON(ORDERS_FILE, []);
}

// --- Routes ---

// GET all products
app.get('/api/products', (req, res) => {
  const products = readJSON(PRODUCTS_FILE, []);
  const { category, featured } = req.query;
  let filtered = products;
  if (category) filtered = filtered.filter(p => p.category === category);
  if (featured === 'true') filtered = filtered.filter(p => p.featured);
  res.json(filtered);
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const products = readJSON(PRODUCTS_FILE, []);
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// POST create product (admin)
app.post('/api/products', (req, res) => {
  const { title, subtitle, price, image, category, description, stock, featured } = req.body;
  if (!title || !price) {
    return res.status(400).json({ error: 'Title and price are required' });
  }
  const products = readJSON(PRODUCTS_FILE, []);
  const newProduct = {
    id: uuidv4(),
    title,
    subtitle: subtitle || '',
    price: Number(price),
    image: image || '',
    category: category || 'General',
    description: description || '',
    stock: Number(stock) || 0,
    featured: featured === true,
  };
  products.push(newProduct);
  writeJSON(PRODUCTS_FILE, products);
  res.status(201).json(newProduct);
});

// PUT update product (admin)
app.put('/api/products/:id', (req, res) => {
  const products = readJSON(PRODUCTS_FILE, []);
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });
  products[index] = { ...products[index], ...req.body, id: req.params.id };
  writeJSON(PRODUCTS_FILE, products);
  res.json(products[index]);
});

// DELETE product (admin)
app.delete('/api/products/:id', (req, res) => {
  const products = readJSON(PRODUCTS_FILE, []);
  const filtered = products.filter(p => p.id !== req.params.id);
  if (filtered.length === products.length) {
    return res.status(404).json({ error: 'Product not found' });
  }
  writeJSON(PRODUCTS_FILE, filtered);
  res.json({ message: 'Product deleted' });
});

// GET categories
app.get('/api/categories', (req, res) => {
  const products = readJSON(PRODUCTS_FILE, []);
  const categories = [...new Set(products.map(p => p.category))];
  res.json(categories);
});

// --- Cart routes (Neon PostgreSQL) ---

// GET /api/cart — load cart items with product details
app.get('/api/cart', async (req, res) => {
  const cartId = req.headers['x-cart-id'] || req.query.cartId;
  if (!cartId) return res.status(400).json({ error: 'cartId required' });

  const client = await pool.connect();
  try {
    // Ensure cart exists
    await client.query(
      'INSERT INTO carts (id) VALUES ($1) ON CONFLICT (id) DO NOTHING',
      [cartId]
    );

    const result = await client.query(
      `SELECT ci.product_id, ci.quantity
       FROM cart_items ci
       WHERE ci.cart_id = $1`,
      [cartId]
    );

    // Enrich with product details from JSON
    const products = readJSON(PRODUCTS_FILE, []);
    const items = result.rows
      .map(row => {
        const product = products.find(p => p.id === row.product_id);
        if (!product) return null;
        return { ...product, quantity: row.quantity };
      })
      .filter(Boolean);

    res.json({ items });
  } catch (err) {
    console.error('Cart fetch error:', err);
    res.status(500).json({ error: 'Failed to load cart' });
  } finally {
    client.release();
  }
});

// POST /api/cart/add — add item to cart
app.post('/api/cart/add', async (req, res) => {
  const { cartId, productId, quantity = 1 } = req.body;
  if (!cartId || !productId) {
    return res.status(400).json({ error: 'cartId and productId required' });
  }

  const client = await pool.connect();
  try {
    await client.query(
      'INSERT INTO carts (id) VALUES ($1) ON CONFLICT (id) DO NOTHING',
      [cartId]
    );

    const existing = await client.query(
      'SELECT quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2',
      [cartId, productId]
    );

    if (existing.rows.length > 0) {
      await client.query(
        'UPDATE cart_items SET quantity = quantity + $1 WHERE cart_id = $2 AND product_id = $3',
        [quantity, cartId, productId]
      );
    } else {
      await client.query(
        'INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)',
        [cartId, productId, quantity]
      );
    }

    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [
      cartId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error('Cart add error:', err);
    res.status(500).json({ error: 'Failed to add to cart' });
  } finally {
    client.release();
  }
});

// POST /api/cart/update — set quantity
app.post('/api/cart/update', async (req, res) => {
  const { cartId, productId, quantity } = req.body;
  if (!cartId || !productId || quantity === undefined) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const client = await pool.connect();
  try {
    if (quantity < 1) {
      await client.query(
        'DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2',
        [cartId, productId]
      );
    } else {
      await client.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity)
         VALUES ($1, $2, $3)
         ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = $3`,
        [cartId, productId, quantity]
      );
    }
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [
      cartId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error('Cart update error:', err);
    res.status(500).json({ error: 'Failed to update cart' });
  } finally {
    client.release();
  }
});

// POST /api/cart/remove — remove item
app.post('/api/cart/remove', async (req, res) => {
  const { cartId, productId } = req.body;
  const client = await pool.connect();
  try {
    await client.query(
      'DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2',
      [cartId, productId]
    );
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [
      cartId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error('Cart remove error:', err);
    res.status(500).json({ error: 'Failed to remove from cart' });
  } finally {
    client.release();
  }
});

// POST /api/cart/clear — empty cart
app.post('/api/cart/clear', async (req, res) => {
  const { cartId } = req.body;
  const client = await pool.connect();
  try {
    await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    await client.query('UPDATE carts SET updated_at = NOW() WHERE id = $1', [
      cartId,
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error('Cart clear error:', err);
    res.status(500).json({ error: 'Failed to clear cart' });
  } finally {
    client.release();
  }
});

// --- Orders (JSON file) ---

// POST create order
app.post('/api/orders', async (req, res) => {
  const { items, customer, total, cartId } = req.body;
  if (!items || !items.length || !customer || !total) {
    return res.status(400).json({ error: 'Invalid order data' });
  }
  const orders = readJSON(ORDERS_FILE, []);
  const newOrder = {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    items,
    customer,
    total: Number(total),
    status: 'pending',
  };
  orders.push(newOrder);
  writeJSON(ORDERS_FILE, orders);

  // Clear the cart after placing order
  if (cartId) {
    const client = await pool.connect();
    try {
      await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);
    } catch (err) {
      console.error('Cart clear after order error:', err);
    } finally {
      client.release();
    }
  }

  res.status(201).json(newOrder);
});

// GET all orders (admin)
app.get('/api/orders', (req, res) => {
  const orders = readJSON(ORDERS_FILE, []);
  res.json(orders);
});

// Start server after DB init
initDb().then(() => {
  app.listen(PORT, () => {
    console.log(`Ecommerce server running on http://localhost:${PORT}`);
  });
});
