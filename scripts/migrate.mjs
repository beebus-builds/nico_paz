// One-time (idempotent) migration: JSON-file/doc-store data -> relational Neon tables.
// Run: node --env-file=.env scripts/migrate.mjs
import { initSchema, initDb } from '../lib/db.js';
import { getProducts, getOrders } from '../lib/products.js';
import { getAllPosts } from '../lib/blog.js';
import { getMessages } from '../lib/messages.js';

await initDb();
await initSchema();

const products = await getProducts();
const posts = await getAllPosts();
const messages = await getMessages();
const orders = await getOrders();

console.log(`[migrate] relational store ready — products: ${products.length}, posts: ${posts.length}, messages: ${messages.length}, orders: ${orders.length}`);
process.exit(0);
