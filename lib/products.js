import { v4 as uuidv4 } from 'uuid';
import { getDoc, putDoc } from './docStore';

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

export async function getProducts() {
  const doc = await getDoc('catalog', 'products');
  if (!doc) {
    const seed = SEED.map((p) => ({ id: uuidv4(), ...p }));
    await putDoc('catalog', 'products', seed);
    return seed;
  }
  return doc;
}

export async function getProductById(id) {
  return (await getProducts()).find((p) => p.id === id) || null;
}

export async function createProduct(data) {
  const products = await getProducts();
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
  await putDoc('catalog', 'products', products);
  return product;
}

export async function updateProduct(id, data) {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...data, id };
  await putDoc('catalog', 'products', products);
  return products[index];
}

export async function deleteProduct(id) {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  await putDoc('catalog', 'products', filtered);
  return true;
}

export async function getOrders() {
  const doc = await getDoc('orders', 'orders');
  return Array.isArray(doc) ? doc : [];
}

export async function createOrder(order) {
  const orders = await getOrders();
  const newOrder = { id: uuidv4(), createdAt: new Date().toISOString(), status: 'pending', ...order };
  orders.push(newOrder);
  await putDoc('orders', 'orders', orders);
  return newOrder;
}
