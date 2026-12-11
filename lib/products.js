import fs from 'node:fs';
import path from 'node:path';
import { v4 as uuidv4 } from 'uuid';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, 'utf8');
    return raw.trim() ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

const SEED = [
  {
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
    title: 'Training Shorts',
    subtitle: 'Performance Gear',
    price: 45.0,
    image: 'https://images.unsplash.com/photo-1526675717239-c075ba7c32a3?w=600&auto=format&fit=crop&q=80',
    category: 'Apparel',
    description: 'Moisture-wicking training shorts.',
    stock: 100,
    featured: false,
  },
  {
    title: 'Fan Scarf',
    subtitle: 'Merchandise',
    price: 25.0,
    image: 'https://images.unsplash.com/photo-1591254361368-60c9448f89a9?w=600&auto=format&fit=crop&q=80',
    category: 'Accessories',
    description: 'Woven supporter scarf with team colours.',
    stock: 200,
    featured: false,
  },
  {
    title: 'Signed Football',
    subtitle: "Collector's Item",
    price: 199.0,
    image: 'https://images.unsplash.com/photo-1565542850-dab87a83e703?w=600&auto=format&fit=crop&q=80',
    category: 'Collectibles',
    description: 'Match ball personally signed by Nico Paz.',
    stock: 5,
    featured: true,
  },
  {
    title: 'Hoodie',
    subtitle: 'Streetwear',
    price: 65.0,
    image: 'https://images.unsplash.com/photo-1556837718-82001299b19d?w=600&auto=format&fit=crop&q=80',
    category: 'Apparel',
    description: 'Premium cotton hoodie with embroidered logo.',
    stock: 60,
    featured: false,
  },
];

export function getProducts() {
  if (!fs.existsSync(PRODUCTS_FILE)) {
    writeJSON(PRODUCTS_FILE, SEED.map((p) => ({ id: uuidv4(), ...p })));
  }
  return readJSON(PRODUCTS_FILE, []);
}

export function getProductById(id) {
  return getProducts().find((p) => p.id === id) || null;
}

export function createProduct(data) {
  const products = getProducts();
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
  };
  products.push(product);
  writeJSON(PRODUCTS_FILE, products);
  return product;
}

export function updateProduct(id, data) {
  const products = getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...data, id };
  writeJSON(PRODUCTS_FILE, products);
  return products[index];
}

export function deleteProduct(id) {
  const products = getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  writeJSON(PRODUCTS_FILE, filtered);
  return true;
}

export function getOrders() {
  return readJSON(ORDERS_FILE, []);
}

export function createOrder(order) {
  const orders = getOrders();
  const newOrder = { id: uuidv4(), createdAt: new Date().toISOString(), status: 'pending', ...order };
  orders.push(newOrder);
  writeJSON(ORDERS_FILE, orders);
  return newOrder;
}
